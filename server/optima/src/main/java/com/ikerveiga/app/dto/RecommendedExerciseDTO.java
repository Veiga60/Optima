package com.ikerveiga.app.dto;

public class RecommendedExerciseDTO {

    private long id;
    private String json;

    public RecommendedExerciseDTO() {

    }

    public RecommendedExerciseDTO(long id, String json) {
        this.id = id;
        this.json = json;
    }

    public RecommendedExerciseDTO(String json) {
        this.json = json;
    }

    public long getId() {
        return this.id;
    }

    public String getJson() {
        return this.json;
    }

    public void setJson(String json) {
        this.json = json;
    }
}
