package com.ikerveiga.app.dao;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.ikerveiga.app.entity.RecommendedExercise;

public interface RecommendedExerciseRepository extends JpaRepository<RecommendedExercise, Long> {

    public List<RecommendedExercise> findByPlayerRecomendationId(long id);

    public List<RecommendedExercise> findByTeamRecomendationId(long id);
}
