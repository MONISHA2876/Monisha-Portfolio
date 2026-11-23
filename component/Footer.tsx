import { FaGithub, FaLinkedin, FaEnvelope } from "react-icons/fa";

export default function Footer() {
    const year = new Date().getFullYear();
    return (
        <footer className="w-full bg-black py-6 text-white">
            <div className="mx-auto flex w-full max-w-5xl flex-col items-center justify-between gap-4 px-4 sm:flex-row">
                <div className="flex space-x-5">
                    <a href="https://github.com/MONISHA2876" target="_blank" rel="noopener noreferrer" aria-label="GitHub">
                        <FaGithub className="h-6 w-6 transition-colors hover:text-gray-500" />
                    </a>
                    <a href="https://www.linkedin.com/in/monisha-singh-tech/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn">
                        <FaLinkedin className="h-6 w-6 transition-colors hover:text-gray-500" />
                    </a>
                    <a href="mailto:monishasingh06@gmail.com" aria-label="Email">
                        <FaEnvelope className="h-6 w-6 transition-colors hover:text-gray-500" />
                    </a>
                </div>
                <p className="text-center text-sm">© {year} Monisha. Built with ❤️</p>
            </div>
        </footer>
    );
}