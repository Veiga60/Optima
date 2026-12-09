package com.ikerveiga.app.entity;

import java.util.ArrayList;
import java.util.List;

import com.ikerveiga.app.dto.RecommendedExerciseDTO;
import com.ikerveiga.app.dto.TeamRecomendationDTO;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.Table;

@Entity
@Table(name = "team_recomendations")
public class TeamRecomendation {

    @Id
    @Column(name = "team_recomendation_id", nullable = false, unique = true)
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private long id;

    @Column(name = "team_recomendation_area", nullable = false, unique = false)
    private String area;

    @Column(columnDefinition = "TEXT", name = "team_recomendation_description", nullable = false, unique = false)
    private String description;

    @ManyToOne(cascade = CascadeType.ALL)
    @JoinColumn(name = "match_id", referencedColumnName = "match_id")
    private Match match;

    @OneToMany(cascade = CascadeType.ALL, orphanRemoval = true)
    @JoinColumn(name = "team_recomendation_id")
    private List<RecommendedExercise> exercises = new ArrayList<>();

    public TeamRecomendation() {

    }

    public TeamRecomendation(long id, String area, String description, Match match,
            List<RecommendedExercise> exercises) {
        this.id = id;
        this.area = area;
        this.description = description;
        this.match = match;
        this.exercises = exercises;
    }

    public TeamRecomendation(String area, String description, Match match, List<RecommendedExercise> exercises) {
        this.area = area;
        this.description = description;
        this.match = match;
        this.exercises = exercises;
    }

    public List<RecommendedExercise> getExercises() {
        return this.exercises;
    }

    public void setExercises(List<RecommendedExercise> exercises) {
        this.exercises = exercises;
    }

    public long getId() {
        return this.id;
    }

    public String getArea() {
        return this.area;
    }

    public void setArea(String area) {
        this.area = area;
    }

    public String getDescription() {
        return this.description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Match getMatch() {
        return this.match;
    }

    public void setMatch(Match match) {
        this.match = match;
    }

    public TeamRecomendationDTO toDTO() {
        TeamRecomendationDTO teamRecomendationDTO = new TeamRecomendationDTO(this.id, this.area, this.description,
                this.match.toDTOwithoutCalls());

        if (this.exercises != null) {
            List<RecommendedExerciseDTO> exercisesDTO = new ArrayList<>();
            for (RecommendedExercise exercise : this.exercises) {
                exercisesDTO.add(exercise.toDTO());
            }
            teamRecomendationDTO.setExercises(exercisesDTO);
        }

        return teamRecomendationDTO;
    }
}
