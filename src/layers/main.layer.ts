import { BotContext, BotMethods } from '@builderbot/bot/dist/types'
import { getHistoryParse } from "../utils/handleHistory"
import AIClass from "../services/ai"
import { flowSeller } from "../flows/seller.flow"
//import { flowSchedule } from "../flows/schedule.flow"
import { flowScheduleze } from "../flows/scheduleze.flow"
//import { flowConfirm } from "../flows/confirm.flow"

const PROMPT_DISCRIMINATOR = `### Historial de Conversación (Vendedor/Cliente) ###
{HISTORY}

### Intenciones del Usuario ###

**HABLAR**: Selecciona esta acción si el cliente parece querer hacer una pregunta o necesita más información.
**RESERVAR**: Selecciona esta acción si el cliente muestra intención de reserva un pedido.

### Instrucciones ###

Por favor, clasifica la siguiente conversación según la intención del usuario.`


/**
 * Determina que flujo va a iniciarse basado en el historial que previo entre el bot y el humano
 */
export default async (_: BotContext, { state, gotoFlow, extensions }: BotMethods) => {
    const ai = extensions.ai as AIClass
    const history = getHistoryParse(state)
    const prompt = PROMPT_DISCRIMINATOR


    //console.log(prompt.replace('{HISTORY}', history))

    const { prediction } = await ai.determineChatFn([
        {
            role: 'system',
            content: prompt.replace('{HISTORY}', history)
        }
    ], 'gpt-4.1')


    console.log({ prediction })

    if (prediction.includes('HABLAR')) return gotoFlow(flowSeller)
    if (prediction.includes('RESERVAR')) return gotoFlow(flowScheduleze)
    //if (text.includes('CONFIRMAR')) return gotoFlow(flowConfirm)
}