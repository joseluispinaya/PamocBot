import { addKeyword, EVENTS } from '@builderbot/bot'
import AIClass from "../services/ai";
import { getHistoryParse, handleHistory } from "../utils/handleHistory";
import { generateTimer } from "../utils/generateTimer";
//import { getCurrentCalendar } from "../services/calendar";
import { getFullCurrentDate } from "src/utils/currentDate";
import { flowConfirm } from "../flows/confirm.flow"
import { format, parse } from "date-fns";

const PROMPT_DETERMINAR = `
### Contexto ###
Eres un asistente que clasifica la intención del cliente en un flujo de reservas.

### Historial de Conversación ###
{HISTORY}

### Intenciones posibles ###
- **CONFIRMAR**: Selecciona esta acción si el cliente acepta, confirma o está de acuerdo con realizar la reserva (ejemplos: "sí", "claro", "adelante", "ok", "confirmo").
- **CANCELAR**: Selecciona esta acción si el cliente rechaza, cancela o no desea continuar con la reserva (ejemplos: "no", "mejor no", "cancelo", "no gracias").

### Instrucciones ###
Analiza el historial de la conversación y devuelve SOLO una de las dos intenciones: **CONFIRMAR** o **CANCELAR**.
`;

const PROMPT_FILTER_DATE = `
### Contexto
Eres un asistente de inteligencia artificial. Tu propósito es determinar la fecha y hora que el cliente quiere, en el formato yyyy/MM/dd HH:mm:ss.

### Fecha y Hora Actual:
{CURRENT_DAY}

### Registro de Conversación:
{HISTORY}

Asistente: "{respuesta en formato (yyyy/MM/dd HH:mm:ss)}"
`;

const generatePromptFilter = (history: string) => {
    const nowDate = getFullCurrentDate();
    const mainPrompt = PROMPT_FILTER_DATE
        .replace('{HISTORY}', history)
        .replace('{CURRENT_DAY}', nowDate);

    return mainPrompt;
}

const flowScheduleze = addKeyword(EVENTS.ACTION).addAction(async (ctx, { extensions, state, flowDynamic }) => {
    await flowDynamic('Dame un momento para consultar la agenda...');
    const ai = extensions.ai as AIClass;
    const history = getHistoryParse(state);

    const promptFilter = generatePromptFilter(history);

    const { date } = await ai.desiredDateFn([
        {
            role: 'system',
            content: promptFilter
        }
    ]);

    const desiredDate = parse(date, 'yyyy/MM/dd HH:mm:ss', new Date());

    const formattedDateFrom = format(desiredDate, 'hh:mm a');
    const message = `¡Perfecto! agendaremos tu pedido para las ${formattedDateFrom} el día ${format(desiredDate, 'dd/MM/yyyy')}. ¿Confirmo tu reserva? *si*`;
    await handleHistory({ content: message, role: 'assistant' }, state);
    await state.update({ desiredDate })

    const chunks = message.split(/(?<!\d)\.\s+/g);
    for (const chunk of chunks) {
        await flowDynamic([{ body: chunk.trim(), delay: generateTimer(150, 250) }]);
    }
}).addAction({capture:true}, async ({body},{gotoFlow, flowDynamic, state, extensions}) => {

    const ai = extensions.ai as AIClass
    const history = getHistoryParse(state);
    const prompt = PROMPT_DETERMINAR
    
    console.log(body)

    const { prediction } = await ai.determineConfirFn([
        {
            role: 'system',
            content: prompt.replace('{HISTORY}', history)
        }
    ], 'gpt-4.1')

    console.log({ prediction })

    if (prediction.includes('CONFIRMAR')) return gotoFlow(flowConfirm)

    //if(body.toLowerCase().includes('si')) return gotoFlow(flowConfirm)
    
    await flowDynamic('¿Prefieres alguna otra fecha y hora?')
    await state.update({desiredDate:null})
})

export { flowScheduleze }