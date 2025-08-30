package com.bananatype.backend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.Data;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

import jakarta.annotation.PostConstruct;
import java.io.IOException;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class TextService {

    private List<String> easyWords;    // english.json (150 words)
    private List<String> mediumWords;  // english_5k.json (5000 words)
    private List<String> hardWords;    // english_10k.json (10000 words)
    private final Random random = new Random();
    private final ObjectMapper objectMapper = new ObjectMapper();

    @PostConstruct
    public void loadEnglishWords() {
        try {
            // Load easy words (english.json)
            ClassPathResource easyResource = new ClassPathResource("static/english.json");
            JsonNode easyNode = objectMapper.readTree(easyResource.getInputStream());
            easyWords = new ArrayList<>();
            easyNode.get("words").forEach(word -> easyWords.add(word.asText()));

            // Load medium words (english_5k.json)
            ClassPathResource mediumResource = new ClassPathResource("static/english_5k.json");
            JsonNode mediumNode = objectMapper.readTree(mediumResource.getInputStream());
            mediumWords = new ArrayList<>();
            mediumNode.get("words").forEach(word -> mediumWords.add(word.asText()));

            // Load hard words (english_10k.json)
            ClassPathResource hardResource = new ClassPathResource("static/english_10k.json");
            JsonNode hardNode = objectMapper.readTree(hardResource.getInputStream());
            hardWords = new ArrayList<>();
            hardNode.get("words").forEach(word -> hardWords.add(word.asText()));

            System.out.println("Loaded word lists:");
            System.out.println("- Easy (english.json): " + easyWords.size() + " words");
            System.out.println("- Medium (english_5k.json): " + mediumWords.size() + " words");
            System.out.println("- Hard (english_10k.json): " + hardWords.size() + " words");

        } catch (IOException e) {
            System.err.println("Error loading word lists: " + e.getMessage());
            // Fallback to basic words if files can't be loaded
            easyWords = Arrays.asList("the", "be", "to", "of", "and", "a", "in", "that", "have", "I", "it", "for", "not", "on", "with", "he", "as", "you", "do", "at");
            mediumWords = easyWords;
            hardWords = easyWords;
        }
    }

    public TypingText getRandomText() {
        return getRandomText(35, "medium");
    }

    public TypingText getRandomText(int wordCount) {
        return getRandomText(wordCount, "medium");
    }

    public TypingText getTextByDifficulty(String difficulty) {
        return getRandomText(35, difficulty);
    }

    public TypingText getTextByLength(int wordCount, String difficulty) {
        return getRandomText(wordCount, difficulty);
    }

    private TypingText getRandomText(int wordCount, String difficulty) {
        List<String> wordList = getWordListByDifficulty(difficulty);
        return generateRandomWords(wordCount, wordList);
    }

    private List<String> getWordListByDifficulty(String difficulty) {
        switch (difficulty.toLowerCase()) {
            case "easy":
                return easyWords;
            case "medium":
                return mediumWords;
            case "hard":
                return hardWords;
            default:
                return mediumWords; // Default to medium
        }
    }

    private TypingText generateRandomWords(int wordCount, List<String> wordList) {
        if (wordList == null || wordList.isEmpty()) {
            wordList = mediumWords; // Fallback to medium words
        }

        StringBuilder text = new StringBuilder();
        for (int i = 0; i < wordCount; i++) {
            if (i > 0) {
                text.append(" ");
            }
            text.append(wordList.get(random.nextInt(wordList.size())));
        }

        String difficulty = getDifficultyFromWordList(wordList);
        return new TypingText(
            "Random " + difficulty.substring(0, 1).toUpperCase() + difficulty.substring(1) + " Text",
            difficulty,
            text.toString()
        );
    }

    private String getDifficultyFromWordList(List<String> wordList) {
        if (wordList == easyWords) {
            return "easy";
        } else if (wordList == mediumWords) {
            return "medium";
        } else if (wordList == hardWords) {
            return "hard";
        } else {
            return "medium";
        }
    }

    // Legacy methods for backward compatibility
    private TypingText generateRandomWords(int wordCount) {
        return generateRandomWords(wordCount, mediumWords);
    }

    private TypingText generateRandomWords(int wordCount, int minLength, int maxLength) {
        List<String> filteredWords = mediumWords.stream()
            .filter(word -> word.length() >= minLength && word.length() <= maxLength)
            .collect(Collectors.toList());

        if (filteredWords.isEmpty()) {
            filteredWords = mediumWords; // Fallback to all medium words
        }

        return generateRandomWords(wordCount, filteredWords);
    }

    private String getDifficultyLevel(int minLength, int maxLength) {
        if (minLength <= 3 && maxLength <= 5) {
            return "easy";
        } else if (minLength <= 6 && maxLength <= 8) {
            return "medium";
        } else {
            return "hard";
        }
    }

    // Get all words from a specific difficulty level
    public List<String> getAllWords(String difficulty) {
        return getWordListByDifficulty(difficulty);
    }

    // Get words by length range from a specific difficulty level
    public List<String> getWordsByLength(String difficulty, int minLength, int maxLength) {
        List<String> wordList = getWordListByDifficulty(difficulty);
        return wordList.stream()
            .filter(word -> word.length() >= minLength && word.length() <= maxLength)
            .collect(Collectors.toList());
    }

    // Get word count for each difficulty level
    public Map<String, Integer> getWordCounts() {
        Map<String, Integer> counts = new HashMap<>();
        counts.put("easy", easyWords.size());
        counts.put("medium", mediumWords.size());
        counts.put("hard", hardWords.size());
        return counts;
    }

    @Data
    public static class TypingText {
        private final String title;
        private final String difficulty;
        private final String text;

        public TypingText(String title, String difficulty, String text) {
            this.title = title;
            this.difficulty = difficulty;
            this.text = text;
        }
    }
}
