import { Shield, Zap, Users, Lock, TrendingUp, Award } from 'lucide-react';

const features = [
  {
    icon: Shield,
    title: 'Advanced Security',
    description: 'Military-grade encryption to protect your data and transactions at all times'
  },
  {
    icon: Zap,
    title: 'Lightning Fast',
    description: 'Optimized infrastructure ensuring instant response times and seamless performance'
  },
  {
    icon: Users,
    title: 'Thriving Community',
    description: 'Connect with thousands of active members sharing knowledge and experiences'
  },
  {
    icon: Lock,
    title: 'Privacy First',
    description: 'Your privacy matters. We never share or sell your personal information'
  },
  {
    icon: TrendingUp,
    title: 'Constant Growth',
    description: 'Regular updates and new features based on community feedback and innovation'
  },
  {
    icon: Award,
    title: 'Premium Quality',
    description: 'Carefully curated products and services meeting the highest standards'
  }
];

export default function Features() {
  return (
    <section id="features" className="py-24 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">
            Why Choose VYNTRA?
          </h2>
          <p className="text-xl text-gray-400">
            Experience the perfect blend of innovation, security, and community
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-[rgb(21,19,24)] border border-[rgb(30,27,34)] rounded-xl p-8 hover:border-[rgb(75,70,175)] transition-all duration-300 hover:transform hover:scale-105"
            >
              <feature.icon className="w-12 h-12 text-[rgb(75,70,175)] mb-4" />
              <h3 className="text-xl font-semibold text-white mb-3">
                {feature.title}
              </h3>
              <p className="text-gray-400 leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
