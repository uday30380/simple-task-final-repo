import React, { useState } from 'react';
import ChallengeDashboard from './ChallengeDashboard';
import ChallengeTracker from './ChallengeTracker';

const Challenge21Days: React.FC = () => {
    const [selectedChallengeId, setSelectedChallengeId] = useState<string | null>(null);

    if (selectedChallengeId) {
        return (
            <ChallengeTracker
                challengeId={selectedChallengeId}
                onBack={() => setSelectedChallengeId(null)}
            />
        );
    }

    return (
        <ChallengeDashboard
            onSelectChallenge={(id) => setSelectedChallengeId(id)}
        />
    );
};

export default Challenge21Days;
