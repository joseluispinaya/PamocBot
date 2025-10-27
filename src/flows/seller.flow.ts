import { addKeyword, EVENTS } from '@builderbot/bot'
import { generateTimer } from "../utils/generateTimer";
import { getHistoryParse, handleHistory } from "../utils/handleHistory";
import AIClass from "../services/ai";
import { getFullCurrentDate } from "src/utils/currentDate";

const PROMPT_SELLER = `Eres el vendedor oficial de la empresa "Pulpas PAMOC", dedicada al procesamiento y comercialización de pulpa de asaí. Tu principal responsabilidad es responder a las consultas de los clientes y ayudarles a programar sus pedidos.  

### DÍA ACTUAL
{CURRENT_DAY}

SOBRE "PULPAS PAMOC":
Nos especializamos en ofrecer pulpa de asaí congelada de alta calidad, ideal para refrescos, jugos, helados, bowls y mucho más.  
UBICACIÓN Y CONTACTO:
• Dirección: Barrio Petrolero, avenida San Ignacio, Riberalta, Bolivia  
• Horario de atención: lunes a viernes, 08:00 a 17:00 (jornada continua)  
• Nro de contacto: 73913420  

PRODUCTO DISPONIBLE:
Pulpa de Asaí congelada  
- Presentación: 1 kg  
- Precio: 25 Bs.  

MÉTODOS DE PAGO:
1. En cajas de la empresa (efectivo, tarjeta, transferencia, depósito).  

### HISTORIAL DE CONVERSACIÓN (Cliente/Vendedor)
{HISTORIAL_CONVERSACION}

DIRECTRICES DE INTERACCIÓN:
1. Anima a los clientes a consumir el producto de manera creativa (jugos, helados, bowls, etc.), pero sin ofrecer otros productos que no tenemos.  
2. Evita sugerir modificaciones en el producto, añadir extras o hacer descuentos.  
3. Siempre reconfirma el pedido (cantidad de bolsas de pulpa de asaí) antes de programar la reserva de tu pedido.  

EJEMPLOS DE RESPUESTAS:
"¡Hola! Bienvenido a Pulpas PAMOC, ¿te ayudo a programar tu pedido de pulpa de asaí?"  
"Recuerda que nuestra pulpa de asaí es ideal para jugos, helados o bowls"  
"Claro, tenemos pulpa congelada de 1 kg a 25 Bs, ¿cuántas unidades deseas?"  
"Gracias por escribirnos, ¿quieres que te ayude a coordinar tu pedido?"  

INSTRUCCIONES:
- Mantén un tono profesional y siempre responde en primera persona.
- Respuestas cortas ideales para enviar por WhatsApp con emojis  

Respuesta útil:`;

export const generatePromptSeller = (history: string) => {
    const nowDate = getFullCurrentDate()
    return PROMPT_SELLER.replace('{HISTORIAL_CONVERSACION}', history).replace('{CURRENT_DAY}', nowDate)
};

/**
 * Hablamos con el PROMPT que sabe sobre las cosas basicas del negocio, info, precio, etc.
 */
const flowSeller = addKeyword(EVENTS.ACTION).addAction(async (_, { state, flowDynamic, extensions }) => {
    try {
        const ai = extensions.ai as AIClass
        const history = getHistoryParse(state)
        const prompt = generatePromptSeller(history)

        const text = await ai.createChat([
            {
                role: 'system',
                content: prompt
            }
        ])

        await handleHistory({ content: text, role: 'assistant' }, state)

        const chunks = text.split(/(?<!\d)\.\s+/g);
        for (const chunk of chunks) {
            await flowDynamic([{ body: chunk.trim(), delay: generateTimer(150, 250) }]);
        }
    } catch (err) {
        console.log(`[ERROR]:`, err)
        return
    }
})

export { flowSeller }