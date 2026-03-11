import React, { useState, useEffect, useRef } from 'react';
import { RocketIcon } from './Icons';

interface LogoProps {
    size?: 'small' | 'medium' | 'large';
    showText?: boolean;
    animated?: boolean;
    onClick?: () => void;
    className?: string;
}

const Logo: React.FC<LogoProps> = ({
    size = 'medium',
    showText = true,
    animated = true,
    onClick,
    className = ''
}) => {
    const [isHovered, setIsHovered] = useState(false);
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
    const [isMounted, setIsMounted] = useState(false);
    const logoRef = useRef<HTMLDivElement>(null);

    // Trigger entrance animation on mount
    useEffect(() => {
        if (animated) {
            const timer = setTimeout(() => setIsMounted(true), 100);
            return () => clearTimeout(timer);
        } else {
            setTimeout(() => setIsMounted(true), 0);
        }
    }, [animated]);

    // Track mouse position for 3D tilt effect
    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!logoRef.current || !animated) return;

        const rect = logoRef.current.getBoundingClientRect();
        const centerX = rect.left + rect.width / 2;
        const centerY = rect.top + rect.height / 2;

        const deltaX = (e.clientX - centerX) / (rect.width / 2);
        const deltaY = (e.clientY - centerY) / (rect.height / 2);

        setMousePosition({ x: deltaX, y: deltaY });
    };

    const handleMouseLeave = () => {
        setIsHovered(false);
        setMousePosition({ x: 0, y: 0 });
    };

    // Size configurations
    const sizeConfig = {
        small: {
            container: 'w-10 h-10',
            icon: 16,
            text: 'text-sm',
            blur: 'blur-[40px]',
        },
        medium: {
            container: 'w-12 h-12',
            icon: 24,
            text: 'text-xl',
            blur: 'blur-[60px]',
        },
        large: {
            container: 'w-16 h-16',
            icon: 32,
            text: 'text-2xl',
            blur: 'blur-[80px]',
        },
    };

    const config = sizeConfig[size];

    // 3D transform based on mouse position
    const tiltStyle = animated && isHovered ? {
        transform: `perspective(1000px) rotateX(${-mousePosition.y * 10}deg) rotateY(${mousePosition.x * 10}deg) scale(1.05)`,
    } : {};

    return (
        <div
            className={`flex flex-col items-center gap-3 relative ${className}`}
            onClick={onClick}
            role={onClick ? 'button' : undefined}
            tabIndex={onClick ? 0 : undefined}
        >
            {/* Logo Icon Container */}
            <div
                ref={logoRef}
                onMouseEnter={() => setIsHovered(true)}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                className={`
                    ${config.container} 
                    rounded-2xl 
                    flex items-center justify-center 
                    relative
                    transition-all duration-500
                    ${animated ? 'cursor-pointer' : ''}
                    ${isMounted ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-4 scale-80'}
                `}
                style={{
                    ...tiltStyle,
                    transitionTimingFunction: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
                }}
            >
                {/* Floating Background Glow */}
                {animated && (
                    <div
                        className={`
                            absolute inset-0 -z-10
                            bg-gradient-to-br from-orange-400 via-orange-500 to-orange-600
                            ${config.blur}
                            rounded-full
                            ${isHovered ? 'opacity-70 scale-150' : 'opacity-40 scale-100'}
                            transition-all duration-700
                            animate-pulse-slow
                        `}
                    />
                )}

                {/* Rainbow Gradient Shimmer (on hover) */}
                {animated && isHovered && (
                    <div
                        className="
                            absolute inset-0 -z-5
                            bg-gradient-to-r from-pink-500 via-purple-500 to-cyan-500
                            rounded-2xl opacity-30
                            animate-spin-slow
                        "
                        style={{ animation: 'spin 3s linear infinite' }}
                    />
                )}

                {/* Main Logo Background */}
                <div
                    className={`
                        ${config.container}
                        rounded-2xl 
                        bg-gradient-to-br from-orange-500 to-orange-600
                        flex items-center justify-center 
                        shadow-lg shadow-orange-500/30
                        backdrop-blur-sm
                        border border-white/20
                        relative z-10
                        ${isHovered ? 'shadow-2xl shadow-orange-500/50' : ''}
                        transition-shadow duration-300
                    `}
                >
                    {/* Inner Glow Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-br from-white/20 to-transparent rounded-2xl" />

                    {/* Rocket Icon */}
                    <RocketIcon
                        size={config.icon}
                        className={`
                            text-white relative z-20
                            ${animated && isHovered ? 'animate-bounce-custom' : ''}
                        `}
                    />
                </div>
            </div>

            {/* Logo Text */}
            {showText && (
                <h1
                    className={`
                        hidden lg:block ${config.text} font-black tracking-tight text-center
                        ${isMounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}
                        transition-all duration-700 delay-200
                    `}
                >
                    <span className="text-slate-800">Simple</span>
                    <span className="text-orange-500">Tasks</span>
                </h1>
            )}
        </div>
    );
};

export default Logo;
