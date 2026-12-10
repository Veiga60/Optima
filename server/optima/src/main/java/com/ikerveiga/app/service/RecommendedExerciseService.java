package com.ikerveiga.app.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.ikerveiga.app.dao.PlayerRecomendationRepository;
import com.ikerveiga.app.dao.RecommendedExerciseRepository;
import com.ikerveiga.app.dao.TeamRecomendationRepository;
import com.ikerveiga.app.entity.PlayerRecomendation;
import com.ikerveiga.app.entity.RecommendedExercise;
import com.ikerveiga.app.entity.TeamRecomendation;

@Service
public class RecommendedExerciseService {

    private RecommendedExerciseRepository recommendedExerciseDao;
    private PlayerRecomendationRepository playerRecomendationDao;
    private TeamRecomendationRepository teamRecomendationDao;

    @Autowired
    public RecommendedExerciseService(RecommendedExerciseRepository recommendedExerciseDao,
            PlayerRecomendationRepository playerRecomendationDao,
            TeamRecomendationRepository teamRecomendationDao) {
        this.recommendedExerciseDao = recommendedExerciseDao;
        this.playerRecomendationDao = playerRecomendationDao;
        this.teamRecomendationDao = teamRecomendationDao;
    }

    public List<RecommendedExercise> getRecommendedExercisesOfPlayerRecomendation(long id) {
        PlayerRecomendation playerRecomendation = playerRecomendationDao.findById(id);

        if (playerRecomendation == null) {
            throw new RuntimeException("Player recomendation not found");
        }

        List<RecommendedExercise> recommendedExercises = recommendedExerciseDao
                .findByPlayerRecomendationId(playerRecomendation.getId());

        return recommendedExercises;
    }

    public List<RecommendedExercise> getRecommendedExercisesOfTeamRecomendation(long id) {
        TeamRecomendation teamRecomendation = teamRecomendationDao.findById(id);

        if (teamRecomendation == null) {
            throw new RuntimeException("Team recomendation not found");
        }

        List<RecommendedExercise> recommendedExercises = recommendedExerciseDao
                .findByPlayerRecomendationId(teamRecomendation.getId());

        return recommendedExercises;
    }
}
