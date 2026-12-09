package com.ikerveiga.app.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ikerveiga.app.dao.MatchRepository;
import com.ikerveiga.app.dao.TeamRecomendationRepository;
import com.ikerveiga.app.entity.Match;
import com.ikerveiga.app.entity.RecommendedExercise;
import com.ikerveiga.app.entity.TeamRecomendation;

@Service
public class TeamRecomendationService {

    TeamRecomendationRepository teamRecomendationDAO;
    MatchRepository matchDAO;

    @Autowired
    public TeamRecomendationService(TeamRecomendationRepository teamRecomendationDAO, MatchRepository matchDAO) {
        this.teamRecomendationDAO = teamRecomendationDAO;
        this.matchDAO = matchDAO;
    }

    public void createTeamRecomendation(String area, String description, long matchId, List<String> exercises) {
        Match match = matchDAO.findById(matchId);

        List<RecommendedExercise> recommendedExercises = new ArrayList<>();
        for (String exerciseString : exercises) {
            RecommendedExercise exercise = new RecommendedExercise(exerciseString);
            recommendedExercises.add(exercise);
        }

        if (match == null) {
            throw new RuntimeException("Match not found");
        }

        TeamRecomendation teamRecomendation = new TeamRecomendation(area, description, match, recommendedExercises);

        teamRecomendationDAO.save(teamRecomendation);
    }

    @Transactional
    public List<TeamRecomendation> getTeamRecomendations(long matchId) {
        Match match = matchDAO.findById(matchId);

        if (match == null) {
            throw new RuntimeException("Match not found");
        }

        List<TeamRecomendation> teamRecomendation = teamRecomendationDAO.findByMatch(match);

        return teamRecomendation;
    }
}
