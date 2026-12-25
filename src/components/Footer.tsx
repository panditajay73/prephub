import { Github, Linkedin } from 'lucide-react';

export function Footer() {
  return (
    <footer className="border-t border-[#262629] bg-[#111113] px-6 py-4">
      <div className="mx-auto flex max-w-6xl flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#8E8E93]">
        <p className="font-mono text-[11px]">
          SDE Prep Hub · Foundations to 25+ LPA
        </p>
        <div className="flex items-center gap-3">
          <span>
            Built by <span className="font-medium text-[#EDEDEF]">Ajay Pandey</span>
          </span>
          <a
            href="https://github.com/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="text-[#8E8E93] hover:text-[#EDEDEF] transition"
          >
            <Github className="h-3.5 w-3.5" />
          </a>
          <a
            href="https://www.linkedin.com/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="text-[#8E8E93] hover:text-[#EDEDEF] transition"
          >
            <Linkedin className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </footer>
  );
}
