package com.ikerveiga.app.facade;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RestController;

import com.ikerveiga.app.dto.RecommendedExerciseDTO;
import com.ikerveiga.app.entity.RecommendedExercise;
import com.ikerveiga.app.service.RecommendedExerciseService;

@RestController
public class RecommendedExerciseController {

    private RecommendedExerciseService recommendedExerciseService;

    @Autowired
    public RecommendedExerciseController(RecommendedExerciseService recommendedExerciseService) {
        this.recommendedExerciseService = recommendedExerciseService;
    }

    @GetMapping("/players_recomendations/{playerRecomendationId}/exercises")
    public ResponseEntity<List<RecommendedExerciseDTO>> getRecommendedExercisesOfPlayerRecomendation(
            @PathVariable("playerRecomendationId") long playerRecomendationId) {
        try {
            List<RecommendedExerciseDTO> recommendedExercisesDTO = new ArrayList<>();
            List<RecommendedExercise> recommendedExercises = recommendedExerciseService
                    .getRecommendedExercisesOfPlayerRecomendation(playerRecomendationId);

            for (RecommendedExercise exercise : recommendedExercises) {
                recommendedExercisesDTO.add(exercise.toDTO());
            }

            return ResponseEntity.ok(recommendedExercisesDTO);
        } catch (RuntimeException e) {
            e.printStackTrace();
            if (e.getMessage().equals("Player recomendation not found")) {
                return new ResponseEntity<>(HttpStatus.NOT_FOUND);
            } else {
                return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
            }
        }

    }

    @GetMapping("/team_recomendations/{teamRecomendationId}/exercises")
    public ResponseEntity<List<RecommendedExerciseDTO>> getRecommendedExercisesOfTeamRecomendation(
            @PathVariable("teamRecomendationId") long teamRecomendationId) {
        try {
            List<RecommendedExerciseDTO> recommendedExercisesDTO = new ArrayList<>();
            List<RecommendedExercise> recommendedExercises = recommendedExerciseService
                    .getRecommendedExercisesOfTeamRecomendation(teamRecomendationId);

            for (RecommendedExercise exercise : recommendedExercises) {
                recommendedExercisesDTO.add(exercise.toDTO());
            }

            return ResponseEntity.ok(recommendedExercisesDTO);
        } catch (RuntimeException e) {
            e.printStackTrace();
            if (e.getMessage().equals("Team recomendation not found")) {
                return new ResponseEntity<>(HttpStatus.NOT_FOUND);
            } else {
                return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
            }
        }
    }
}
