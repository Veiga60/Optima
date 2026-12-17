import { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import ExerciseRink from "../components/ExerciseRink";
import '../style/Exercises.css'
import axios from "axios";
import SERVER_URL from "../config";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";

export default function Excercises() {

    const location = useLocation();
    const { recomendationId } = useParams();
    const [recommendedExercises, setRecommendedExercises] = useState([]);

    useEffect(() => {
        console.log('Id: ', recomendationId);
        console.log('Tipo', location?.state?.type);
        if (location?.state?.type == 'player') {
            getPlayerRecomendationExercises();
        } else {
            getTeamRecomendationExercises();
        }
    }, [])

    const getPlayerRecomendationExercises = async () => {
        try {
            const response = await axios.get(`${SERVER_URL}/players_recomendations/${recomendationId}/exercises`, { withCredentials: true });
            setRecommendedExercises(response.data);
            console.log('Ejercicios: ', response.data);
        } catch (error) {
            console.log('Error fetching exercises from player recomendations: ', error)
        }
    }

    const getTeamRecomendationExercises = async () => {
        try {
            const response = await axios.get(`${SERVER_URL}/team_recomendations/${recomendationId}/exercises`, { withCredentials: true });
            setRecommendedExercises(response.data);
            console.log('Ejercicios equipo: ', response.data);
        } catch (error) {
            console.log('Error fetching exercises from team recomendations: ', error)
        }
    }

    return (
        <>
            <div id="exerciseMainDiv">
                <Tabs>
                    <TabList>
                        {
                            recommendedExercises.map((exercise, index) => (
                                <Tab key={exercise.id}>{`Ejercicio ${index + 1}`}</Tab>
                            ))
                        }
                    </TabList>
                    {
                        recommendedExercises.map(exercise => (
                            <TabPanel key={exercise.id}>
                                <ExerciseRink
                                    exercise={JSON.parse(exercise.json)}
                                />
                            </TabPanel>
                        ))
                    }
                </Tabs>

            </div>
        </>
    )
}