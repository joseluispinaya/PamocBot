import { addKeyword, EVENTS } from '@builderbot/bot'
//import AIClass from "../services/ai";
import { clearHistory } from "../utils/handleHistory";
import { format } from "date-fns";
//import { getFullCurrentDate } from "../utils/currentDate";
import { appToCalendar } from "src/services/calendar";

const flowConfirm = addKeyword(EVENTS.ACTION)
    .addAction(async (_, { flowDynamic }) => {
        await flowDynamic('Ok, voy a pedirte unos datos para agendar tu pedido');
        await flowDynamic('¿Cual es tu nombre?');
    })
    .addAction({ capture: true }, async (ctx, { state, flowDynamic, endFlow }) => {
        if (ctx.body.toLocaleLowerCase().includes('cancelar')) {
            clearHistory(state);
            // eslint-disable-next-line builderbot/func-prefix-endflow-flowdynamic
            return endFlow(`¿Como puedo ayudarte?`);
        }

        await state.update({ name: ctx.body });
        await flowDynamic(`Ultima pregunta ¿Cuantas unidades deseas?`);
    })
    .addAction({ capture: true }, async (ctx, { state, flowDynamic, fallBack }) => {
        const cantidad = ctx.body.trim();

        if (!/\d/.test(cantidad)) {
            return fallBack(`Debes ingresar la cantidad con al menos un número (ej: 2, "quiero 3 unidades")`); // 👈 sin await
        }

        const dateObject = {
            name: state.get('name'),
            cantidad, // string completo
            startDate: format(state.get('desiredDate'), 'yyyy/MM/dd HH:mm:ss'),
            phone: ctx.from,
        };

        await appToCalendar(dateObject);

        clearHistory(state);
        await flowDynamic('Listo! tu pedido fue agendado. ¡Buen día!');
    });

export { flowConfirm }