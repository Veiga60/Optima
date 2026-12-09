package com.ikerveiga.app.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.ikerveiga.app.dao.MatchRepository;
import com.ikerveiga.app.dao.PlayerRecomendationRepository;
import com.ikerveiga.app.dao.PlayerRepository;
import com.ikerveiga.app.entity.Match;
import com.ikerveiga.app.entity.Player;
import com.ikerveiga.app.entity.PlayerRecomendation;
import com.ikerveiga.app.entity.RecommendedExercise;

@Service
public class PlayerRecomendationService {

    PlayerRecomendationRepository playerRecomendationDAO;
    MatchRepository matchDAO;
    PlayerRepository playerDAO;

    @Autowired
    public PlayerRecomendationService(PlayerRecomendationRepository playerRecomendationDAO, MatchRepository matchDAO,
            PlayerRepository playerDAO) {
        this.playerRecomendationDAO = playerRecomendationDAO;
        this.matchDAO = matchDAO;
        this.playerDAO = playerDAO;
    }

    public void createPlayerRecomendation(String area, String description, long playerId, long matchId,
            List<String> exercises) {
        Match match = matchDAO.findById(matchId);
        Player player = playerDAO.findById(playerId);
        List<RecommendedExercise> recommendedExercises = new ArrayList<>();
        for (String exerciseString : exercises) {
            RecommendedExercise exercise = new RecommendedExercise(exerciseString);
            recommendedExercises.add(exercise);
        }

        if (match == null) {
            throw new RuntimeException("Match not found");
        }

        if (player == null) {
            throw new RuntimeException("Player not found");
        }

        PlayerRecomendation playerRecomendation = new PlayerRecomendation(area, description, player, match,
                recommendedExercises);

        playerRecomendationDAO.save(playerRecomendation);
    }

    @Transactional
    public List<PlayerRecomendation> getPlayerRecomendations(long playerId, long matchId) {
        Player player = playerDAO.findById(playerId);
        Match match = matchDAO.findById(matchId);

        if (player == null) {
            throw new RuntimeException("Player not found");
        }

        if (match == null) {
            throw new RuntimeException("Match not found");
        }

        List<PlayerRecomendation> playerRecomendation = playerRecomendationDAO.findByPlayerAndMatch(player, match);

        return playerRecomendation;
    }
}
