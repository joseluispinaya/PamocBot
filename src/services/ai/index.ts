import OpenAI from "openai";
import { ChatCompletionMessageParam } from "openai/resources/chat";

class AIClass {
    private openai: OpenAI;
    private model: string

    constructor(apiKey: string, _model: string) {
        this.openai = new OpenAI({ apiKey, timeout: 15 * 1000 });
        if (!apiKey || apiKey.length === 0) {
            throw new Error("OPENAI_KEY is missing");
        }

        this.model = _model
    }

    /**
     * 
     * @param messages 
     * @param model 
     * @param temperature 
     * @returns 
     */
    createChat = async (
        messages: ChatCompletionMessageParam[],
        model?: string,
        temperature = 0
    ) => {
        try {
            const completion = await this.openai.chat.completions.create({
                model: model ?? this.model,
                messages,
                temperature,
                max_tokens: 326,
                top_p: 0,
                frequency_penalty: 0,
                presence_penalty: 0,
            });

            return completion.choices[0].message.content;
        } catch (err) {
            console.error(err);
            return "ERROR";
        }
    };

    /**
     * 
     * @param messages 
     * @param model 
     * @param temperature 
     * @returns 
     */
    desiredDateFn = async (
        messages: ChatCompletionMessageParam[],
        model?: string,
        temperature = 0
    ): Promise<{ date: string }> => {
        try {
            const completion = await this.openai.chat.completions.create({
                model: model ?? this.model,
                temperature,
                messages,
                tools: [
                    {
                        type: "function",
                        function: {
                            name: "fn_desired_date",
                            description: "determine the user's desired date in the format yyyy/MM/dd HH:mm:ss",
                            parameters: {
                                type: "object",
                                properties: {
                                    date: {
                                        type: "string",
                                        description: "yyyy/MM/dd HH:mm:ss.",
                                    },
                                },
                                required: ["date"],
                            },
                        },
                    },
                ],
                tool_choice: { type: "function", function: { name: "fn_desired_date" } },
            });

            const toolCalls = completion.choices[0].message.tool_calls;
            if (!toolCalls || toolCalls.length === 0) {
                return { date: "" };
            }

            // Nos aseguramos de que sea un tool_call de tipo "function"
            const firstCall = toolCalls[0];

            if (firstCall.type === "function") {
                const args = firstCall.function.arguments;
                const response = JSON.parse(args);
                return response;
            }

            return { date: "" };
        } catch (err) {
            console.error(err);
            return { date: "" };
        }
    };

    /**
     * experimental 🟠
     * @param messages 
     * @param model 
     * @param temperature 
     * @returns 
     */
    determineChatFn = async (
        messages: ChatCompletionMessageParam[],
        model?: string,
        temperature = 0
    ): Promise<{ prediction: string }> => {
        try {
            const completion = await this.openai.chat.completions.create({
                model,
                temperature: temperature,
                messages,
                tools: [
                    {
                        type: "function",
                        function: {
                            name: "fn_get_prediction_intent",
                            description: "Predict the user intention for a given conversation",
                            parameters: {
                                type: "object",
                                properties: {
                                    prediction: {
                                        type: "string",
                                        description: "The predicted user intention.",
                                        enum: ["RESERVAR", "HABLAR"],
                                    },
                                },
                                required: ["prediction"],
                            },
                        },
                    },
                ],
                tool_choice: { type: "function", function: { name: "fn_get_prediction_intent" } },
            });

            const toolCalls = completion.choices[0].message.tool_calls;
            if (!toolCalls || toolCalls.length === 0) {
                return { prediction: "" };
            }

            const firstCall = toolCalls[0];

            if (firstCall.type === "function") {
                const args = firstCall.function.arguments;
                const response = JSON.parse(args);
                return response;
            }

            return { prediction: "" };
        } catch (err) {
            console.error(err);
            return { prediction: "" };
        }
    };

    /**
     * experimental 🟠
     * @param messages 
     * @param model 
     * @param temperature 
     * @returns 
     */
    determineConfirFn = async (
        messages: ChatCompletionMessageParam[],
        model?: string,
        temperature = 0
    ): Promise<{ prediction: string }> => {
        try {
            const completion = await this.openai.chat.completions.create({
                model,
                temperature: temperature,
                messages,
                tools: [
                    {
                        type: "function",
                        function: {
                            name: "fn_get_prediction_confirmar",
                            description: "Clasifica si el usuario confirma o cancela una reserva",
                            parameters: {
                                type: "object",
                                properties: {
                                    prediction: {
                                        type: "string",
                                        description: "La intención del usuario",
                                        enum: ["CONFIRMAR", "CANCELAR"],
                                    },
                                },
                                required: ["prediction"],
                            },
                        },
                    },
                ],
                tool_choice: { type: "function", function: { name: "fn_get_prediction_confirmar" } },
            });

            const toolCalls = completion.choices[0].message.tool_calls;
            if (!toolCalls || toolCalls.length === 0) {
                return { prediction: "" };
            }

            const firstCall = toolCalls[0];

            if (firstCall.type === "function") {
                const args = firstCall.function.arguments;
                const response = JSON.parse(args);
                return response;
            }

            return { prediction: "" };
        } catch (err) {
            console.error(err);
            return { prediction: "" };
        }
    };

}

export default AIClass;