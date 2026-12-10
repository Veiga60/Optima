package com.ikerveiga.app.entity;

import com.ikerveiga.app.dto.RecommendedExerciseDTO;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

@Entity
@Table(name = "recommended_exercises")
public class RecommendedExercise {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "exercise_id", nullable = false, unique = true)
    private long id;

    @Column(name = "exercise_json", nullable = false, unique = false, columnDefinition = "TEXT")
    private String json;

    @ManyToOne
    @JoinColumn(name = "player_recomendation_id")
    private PlayerRecomendation playerRecomendation;

    @ManyToOne
    @JoinColumn(name = "team_recomendation_id")
    private TeamRecomendation teamRecomendation;

    public RecommendedExercise() {

    }

    public RecommendedExercise(long id, String json) {
        this.id = id;
        this.json = json;
    }

    public RecommendedExercise(String json) {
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

    public PlayerRecomendation getPlayerRecomendation() {
        return this.playerRecomendation;
    }

    public void setPlayerRecomendation(PlayerRecomendation playerRecomendation) {
        this.playerRecomendation = playerRecomendation;
    }

    public TeamRecomendation getTeamRecomendation() {
        return this.teamRecomendation;
    }

    public void setTeamRecomendation(TeamRecomendation teamRecomendation) {
        this.teamRecomendation = teamRecomendation;
    }

    public RecommendedExerciseDTO toDTO() {
        return new RecommendedExerciseDTO(this.id, this.json);
    }
}