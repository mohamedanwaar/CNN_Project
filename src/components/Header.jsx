import { Satellite, Github } from 'lucide-react';

export default function Header() {
  return (
    <header className="glass sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 
              flex items-center justify-center shadow-lg shadow-indigo-500/25">
              <Satellite className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">SatDamage</h1>
              <p className="text-xs text-gray-500">AI Damage Assessment</p>
            </div>
          </div>

          {/* Navigation */}
          <nav className="hidden md:flex items-center gap-6">
            <a href="#" className="text-gray-400 hover:text-white transition-colors text-sm">
              Documentation
            </a>
            <a href="#" className="text-gray-400 hover:text-white transition-colors text-sm">
              API
            </a>
            <a href="#" className="text-gray-400 hover:text-white transition-colors text-sm">
              About
            </a>
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <a 
              href="#"
              className="p-2 glass-light rounded-lg hover:bg-white/10 transition-all"
            >
              <Github className="w-5 h-5 text-gray-400" />
            </a>
            <button className="btn-primary px-4 py-2 rounded-lg text-sm text-white font-medium">
              Get Started
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
