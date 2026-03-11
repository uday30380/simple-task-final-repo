import React from 'react';

const BackgroundWrapper: React.FC = () => {
    // Simplified for Light/Coral Theme - just a clean background
    return (
        <div className="fixed top-0 left-0 w-full h-full pointer-events-none z-[-1] bg-[#F4F7FE]">
            {/* Optional subtle gradient or pattern can go here later if needed */}
        </div>
    );
};

export default BackgroundWrapper;
