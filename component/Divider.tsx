export default function Divider() {
    const words = [
        "Software Engineer",
        "Web Developer",
        "UI/UX Designer",
        "Open Source Contributor",
        "Full Stack Developer",
        "React Native Developer",
        "Web3 Enthusiast",
        "AI/ML Engineer",
        "System Design Learner",
    ];

    // The list is rendered twice so the -50% marquee keyframe loops seamlessly
    const loop = [...words, ...words];

    return (
        <div className="relative flex h-16 w-full items-center overflow-hidden bg-slate-200 sm:h-20 md:h-24">
            <div className="absolute left-0 top-0 z-10 h-full w-8 bg-gradient-to-r from-slate-200 to-transparent md:w-16" />
            <div className="absolute right-0 top-0 z-10 h-full w-8 bg-gradient-to-l from-slate-200 to-transparent md:w-16" />

            <div className="animate-marquee flex flex-nowrap items-center">
                {loop.map((word, index) => (
                    <span
                        key={index}
                        aria-hidden={index >= words.length}
                        className="whitespace-nowrap px-6 text-3xl text-black sm:px-8 sm:text-5xl md:px-10 md:text-6xl"
                    >
                        {word}
                    </span>
                ))}
            </div>
        </div>
    );
}