"use client";

import React from 'react';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { ArrowLeft, Target, Users, TrendingUp, Briefcase } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { AnimatedBackground } from '@/components/AnimatedBackground';
import { ThemeProvider } from '@/components/ThemeProvider';
import { ContactModal } from '@/components/ContactModal';
import Link from 'next/link';

const ContentBlock: React.FC<{ 
  children: React.ReactNode; 
  delay?: number;
  image?: string;
  reverse?: boolean;
}> = ({ children, delay = 0, image, reverse = false }) => {
  const { ref, inView } = useInView({
    threshold: 0.1,
    triggerOnce: true
  });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 50 }}
      animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
      transition={{ duration: 0.8, delay }}
      className={`grid grid-cols-1 ${image ? 'lg:grid-cols-2' : ''} gap-12 items-center mb-16`}
    >
      {image && (
        <div className={`${reverse ? 'lg:order-2' : ''}`}>
          <motion.img
            src={image}
            alt="Business consulting"
            className="w-full h-64 lg:h-80 object-cover shadow-2xl"
            whileHover={{ scale: 1.02 }}
            transition={{ duration: 0.3 }}
          />
        </div>
      )}
      <div className={`${reverse ? 'lg:order-1' : ''} ${image ? '' : 'max-w-4xl mx-auto'}`}>
        {children}
      </div>
    </motion.div>
  );
};

export default function BusinessPage() {
  const { ref: titleRef, inView: titleInView } = useInView({
    threshold: 0.1,
    triggerOnce: true
  });
  const [showContactModal, setShowContactModal] = useState(false);

  return (
    <ThemeProvider>
      <div className="min-h-screen relative">
        <AnimatedBackground />
        <Header />
        
        <main className="pt-24 pb-20">
          <div className="container mx-auto px-4 md:px-16">
            {/* Back to Home Button */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6 }}
              className="mb-12"
            >
              <Link href="/">
                <Button 
                  variant="outline" 
                  className="bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 font-light"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Вернуться на главную
                </Button>
              </Link>
            </motion.div>

            {/* Main Title */}
            <ContentBlock delay={0.2} image="https://images.pexels.com/photos/3184465/pexels-photo-3184465.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&dpr=1">
              <motion.h1 
                ref={titleRef}
                className="text-4xl md:text-5xl font-thin mb-8 text-black dark:text-white"
                initial={{ opacity: 0, y: 50 }}
                animate={titleInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
                transition={{ duration: 0.8 }}
              >
                Для бизнеса
              </motion.h1>
              <p className="text-lg font-light text-gray-700 dark:text-gray-300 leading-relaxed">
                Я работаю с собственниками и управленцами, которые сталкиваются с личными и командными вызовами, 
                мешающими развитию компании.
              </p>
            </ContentBlock>

            {/* What I help with */}
            <ContentBlock delay={0.4} image="https://images.pexels.com/photos/3184291/pexels-photo-3184291.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&dpr=1" reverse>
              <h2 className="text-3xl md:text-4xl font-thin mb-8 text-black dark:text-white">
                С чем я помогаю
              </h2>
              <div className="space-y-6">
                {[
                  {
                    icon: Target,
                    title: "Собственникам",
                    desc: "справляться со стрессом, выгоранием и трудностью делегирования. Часто именно руководители «тащат» бизнес на себе, компенсируя личные проблемы работой."
                  },
                  {
                    icon: Users,
                    title: "Командам",
                    desc: "наладить взаимодействие, снизить уровень конфликтности и увеличить продуктивность."
                  },
                  {
                    icon: Briefcase,
                    title: "В переговорах",
                    desc: "подготовка стратегии, поддержка в сложных диалогах с партнёрами или внутри команды."
                  }
                ].map((item, index) => (
                  <motion.div
                    key={index}
                    className="flex items-start space-x-4 p-6 bg-white dark:bg-gray-900 shadow-lg"
                    whileHover={{ scale: 1.01, x: 10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <item.icon className="w-8 h-8 text-black dark:text-white mt-1 flex-shrink-0" />
                    <div>
                      <h4 className="font-medium text-black dark:text-white mb-2 text-lg">{item.title} —</h4>
                      <p className="text-gray-600 dark:text-gray-400 font-light leading-relaxed">{item.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </ContentBlock>

            {/* Work formats */}
            <ContentBlock delay={0.6} image="https://images.pexels.com/photos/3184338/pexels-photo-3184338.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&dpr=1">
              <h2 className="text-3xl md:text-4xl font-thin mb-8 text-black dark:text-white">
                Форматы работы
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  "Индивидуальные консультации для собственников и топ-менеджеров.",
                  "Разбор конфликтов и стратегий взаимодействия в управленческих командах.",
                  "Групповые программы и тренинги для сотрудников.",
                  "Супервизия для HR и корпоративных психологов."
                ].map((format, index) => (
                  <motion.div
                    key={index}
                    className="flex items-start space-x-3 p-4 bg-gray-50 dark:bg-gray-800"
                    whileHover={{ scale: 1.02 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="w-2 h-2 bg-black dark:bg-white mt-3 flex-shrink-0"></div>
                    <p className="text-gray-700 dark:text-gray-300 font-light leading-relaxed">{format}</p>
                  </motion.div>
                ))}
              </div>
            </ContentBlock>

            {/* Results */}
            <ContentBlock delay={0.8}>
              <Card className="bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-700 shadow-2xl">
                <CardContent className="p-8">
                  <h2 className="text-3xl md:text-4xl font-thin mb-8 text-black dark:text-white text-center">
                    Результаты для бизнеса
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {[
                      {
                        icon: TrendingUp,
                        text: "собственник работает стратегически, а не «горит» в операционке"
                      },
                      {
                        icon: Users,
                        text: "команда эффективнее решает задачи и не тратит энергию на конфликты"
                      },
                      {
                        icon: Target,
                        text: "бизнес теряет меньше на текучке, ошибках и эмоциональных срывах"
                      },
                      {
                        icon: Briefcase,
                        text: "собственник и ключевые сотрудники сохраняют ресурс для роста компании и жизни за пределами бизнеса"
                      }
                    ].map((result, index) => (
                      <motion.div
                        key={index}
                        className="flex items-start space-x-4 p-6 bg-white dark:bg-gray-800"
                        whileHover={{ scale: 1.02, x: 10 }}
                        transition={{ duration: 0.2 }}
                      >
                        <result.icon className="w-6 h-6 text-black dark:text-white mt-1 flex-shrink-0" />
                        <p className="text-gray-700 dark:text-gray-300 font-light leading-relaxed">{result.text};</p>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </ContentBlock>

            {/* CTA */}
            <ContentBlock delay={1.0}>
              <div className="text-center">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Button 
                    className="bg-black dark:bg-white text-white dark:text-black hover:bg-gray-800 dark:hover:bg-gray-200 transition-all duration-300 font-light px-12 py-4 text-lg"
                    onClick={() => setShowContactModal(true)}
                  >
                    Записаться
                  </Button>
                </motion.div>
              </div>
            </ContentBlock>
          </div>
        </main>

        <Footer hideNavigation />
        
        {/* Contact Modal */}
        {showContactModal && (
          <ContactModal
            isOpen={showContactModal}
            onClose={() => setShowContactModal(false)}
            serviceName="Для бизнеса"
          />
        )}
      </div>
    </ThemeProvider>
  );
}