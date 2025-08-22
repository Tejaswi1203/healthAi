(function(){
    function mapIds(suffix){
        return {
            water: document.getElementById('waterIntake'+suffix),
            food: document.getElementById('foodLog'+suffix),
            exercise: document.getElementById('exerciseMins'+suffix),
            addWater: document.getElementById('addWater'+suffix),
            addFood: document.getElementById('addFood'+suffix),
            addExercise: document.getElementById('addExercise'+suffix),
            waterProgress: document.getElementById('waterProgress'+suffix),
            exerciseProgress: document.getElementById('exerciseProgress'+suffix),
            list: document.getElementById('trackerList'+suffix),
            alerts: document.getElementById('trackerAlerts'+suffix),
            challenges: document.getElementById('challenges'+suffix)
        };
    }
    
    function updateBars(tracker, nodes){
        const waterPct = Math.min(100, Math.round((tracker.water/8)*100));
        const exPct = Math.min(100, Math.round((tracker.exercise/30)*100));
        if (nodes.waterProgress) nodes.waterProgress.style.width = waterPct+'%';
        if (nodes.exerciseProgress) nodes.exerciseProgress.style.width = exPct+'%';
        if (nodes.list) nodes.list.textContent = `Water: ${tracker.water} glasses | Exercise: ${tracker.exercise} mins | Foods: ${(tracker.foods||[]).map(f=>f.item).join(', ')}`;
        if (nodes.challenges) nodes.challenges.innerHTML = '';
    }

    function renderChallenges(nodes, tracker) {
        if (!nodes.challenges) return;
        nodes.challenges.innerHTML = '';
        const challenges = [
            { id: 'steps5k', label: 'Walk 5000 steps', done: (tracker.exercise >= 30) },
            { id: 'water8', label: 'Drink 8 glasses water', done: (tracker.water >= 8) }
        ];
        challenges.forEach(c => {
            const span = document.createElement('span');
            span.className = `badge ${c.done ? 'bg-success' : 'bg-secondary'}`;
            span.textContent = c.label + (c.done ? ' ✓' : '');
            nodes.challenges.appendChild(span);
        });
    }

    document.addEventListener('DOMContentLoaded', () => {
        const hp = window.healthPredictor; 
        if (!hp) return;
        
        // Map both tracker sections
        const nodes1 = mapIds('');  // Original tracker
        const nodes2 = mapIds('2'); // New tabbed tracker
        
        // Function to update both trackers
        const updateAllTrackers = () => {
            const tracker = hp.tracker || {};
            updateBars(tracker, nodes1);
            updateBars(tracker, nodes2);
            renderChallenges(nodes1, tracker);
            renderChallenges(nodes2, tracker);
        };

        // Add event listeners for both trackers
        [nodes1, nodes2].forEach(nodes => {
            if (nodes.addWater) nodes.addWater.addEventListener('click', () => { 
                hp.addWaterIntake?.(); 
                updateAllTrackers(); 
            });
            if (nodes.addFood) nodes.addFood.addEventListener('click', () => { 
                hp.addFoodLog?.(); 
                updateAllTrackers(); 
            });
            if (nodes.addExercise) nodes.addExercise.addEventListener('click', () => { 
                hp.addExerciseMinutes?.(); 
                updateAllTrackers(); 
            });
        });

        // Initial update
        setTimeout(updateAllTrackers, 100);
    });
})();
