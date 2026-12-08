package com.ikerveiga.app.service;

import org.springframework.ai.anthropic.AnthropicChatModel;
import org.springframework.ai.chat.model.ChatResponse;
import org.springframework.ai.chat.prompt.Prompt;
import org.springframework.stereotype.Service;

@Service
public class AIService {

        private final AnthropicChatModel chatModel;

        public AIService(AnthropicChatModel chatModel) {
                this.chatModel = chatModel;
        }

        public String getRecomendations(String data) {
                ChatResponse full = chatModel.call(new Prompt(data));

                String text = full.getResults().stream()
                                .map(g -> g.getOutput().getText())
                                .filter(t -> t != null && !t.isBlank())
                                .collect(java.util.stream.Collectors.joining());

                if (text.isBlank()) {
                        throw new RuntimeException("Respuesta vacía");
                }
                return text;
        }
}
