import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import ExerciseRink from "../components/ExerciseRink";
import '../style/Exercises.css'
import axios from "axios";
import SERVER_URL from "../config";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";

export default function Excercises() {

    const { recomendationId } = useParams();
    const [recommendedExercises, setRecommendedExercises] = useState([]);

    useEffect(() => {
        console.log('Id: ', recomendationId);
        getPlayerRecomendationExercises();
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

    const demoExercise = {
        title: "Salida 2v1 tras presión",
        description: "D1 pasa a F1 en banda y F1 ataca portería.",
        players: [
            { id: "F1", label: "F1", color: "#000000", x: 300, y: 150 },
            { id: "D1", label: "D1", color: "#000000", x: 180, y: 250 },
        ],
        cones: [
            { x: 450, y: 200 }
        ],
        arrows: [
            { type: "pass", x1: 180, y1: 250, x2: 300, y2: 150 },
            {
                type: "skate",
                points: [
                    { x: 300, y: 150 },
                    { x: 750, y: 220 }
                ]
            }
        ],
        pucks: [
            { x: 200, y: 250 }
        ]
    }

    return (
        <>
            <div id="exerciseMainDiv">
                <Tabs>
                    <TabList>
                        {
                            recommendedExercises.map((exercise, index) => (
                                <Tab>{`Ejercicio ${index + 1}`}</Tab>
                            ))
                        }
                    </TabList>
                    {
                        recommendedExercises.map(exercise => (
                            <TabPanel>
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