"use client";

import React from 'react';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useInView } from 'react-intersection-observer';
import { ArrowLeft, Users, Clock, Calendar, DollarSign, CreditCard, MapPin, UserCheck, ChevronLeft, ChevronRight } from 'lucide-react';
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
            alt="Group therapy"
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

export default function GroupTherapyPage() {
  const { ref: titleRef, inView: titleInView } = useInView({
    threshold: 0.1,
    triggerOnce: true
  });
  const [showContactModal, setShowContactModal] = useState(false);

  // Mobile slider state for stages
  const [currentStageSlide, setCurrentStageSlide] = useState(0);
  const stages = [
    { num: "1", title: "Старт и объединение", desc: "поиск своего места, формирование доверия." },
    { num: "2", title: "Конфронтация", desc: "столкновение с реальными чувствами, вскрытие скрытых сценариев." },
    { num: "3", title: "Проживание ролей", desc: "лидер, ведомый, изолированный, «тихоня» и другие. Каждый участник пробует себя в разных позициях, развивает гибкость, видит свои сильные и уязвимые стороны." },
    { num: "4", title: "Работа с теневой частью", desc: "встреча с тем, что обычно скрыто. Именно там вы находите ресурс для перемен." },
    { num: "5", title: "Выход к ресурсам", desc: "новые стратегии поведения и интеграция опыта в жизнь." }
  ];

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
            <ContentBlock delay={0.2} image="https://images.pexels.com/photos/7176319/pexels-photo-7176319.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&dpr=1">
              <motion.h1 
                ref={titleRef}
                className="text-3xl md:text-5xl font-thin mb-8 text-black dark:text-white leading-tight"
                initial={{ opacity: 0, y: 50 }}
                animate={titleInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
                transition={{ duration: 0.8 }}
              >
                Трансформационная психологическая группа
              </motion.h1>
              <div className="space-y-6 text-lg font-light text-gray-700 dark:text-gray-300 leading-relaxed">
                <p>
                  Это не тренинг и не лекция. Это живое пространство, где вы меняетесь в процессе.
                  За 4 месяца группа становится зеркалом вашей жизни — с привычными сценариями, ролями, конфликтами и новыми открытиями.
                </p>
                <p>
                  В группу приходят разные люди: предприниматели, специалисты, родители, люди в кризисе или на этапе перемен. 
                  Всех объединяет одно — желание выйти за пределы старых сценариев и раскрыть свой реальный потенциал.
                </p>
              </div>
            </ContentBlock>

            {/* How it works */}
            <ContentBlock delay={0.4} image="https://images.pexels.com/photos/4144923/pexels-photo-4144923.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&dpr=1" reverse>
              <h2 className="text-3xl md:text-4xl font-thin mb-8 text-black dark:text-white">
                Как это работает
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  { icon: Calendar, title: "Формат", desc: "онлайн в Zoom" },
                  { icon: Clock, title: "Регулярность", desc: "раз в неделю по 3 часа" },
                  { icon: MapPin, title: "Срок", desc: "4 месяца" },
                  { icon: Users, title: "Состав", desc: "максимум 10 участников, закрытая группа" }
                ].map((item, index) => (
                  <motion.div
                    key={index}
                    className="flex items-start space-x-4 p-4 bg-gray-50 dark:bg-gray-800"
                    whileHover={{ scale: 1.02 }}
                    transition={{ duration: 0.2 }}
                  >
                    <item.icon className="w-6 h-6 text-black dark:text-white mt-1" />
                    <div>
                      <h4 className="font-medium text-black dark:text-white">{item.title}:</h4>
                      <p className="text-gray-600 dark:text-gray-400 font-light">{item.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
              <p className="mt-6 text-gray-700 dark:text-gray-300 font-light">
                <strong>Отбор:</strong> участие только через предварительное интервью. 
                На нём мы определяем ваш запрос и смотрим, подходит ли вам группа.
              </p>
            </ContentBlock>

            {/* Stages */}
            <ContentBlock delay={0.6} image="https://images.pexels.com/photos/4101143/pexels-photo-4101143.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&dpr=1">
              <h2 className="text-3xl md:text-4xl font-thin mb-8 text-black dark:text-white">
                Этапы
              </h2>
              
              {/* Desktop version */}
              <div className="hidden md:block space-y-6">
                {stages.map((stage, index) => (
                  <motion.div
                    key={index}
                    className="flex items-start space-x-4 p-6 bg-white dark:bg-gray-900 shadow-lg"
                    whileHover={{ scale: 1.01, x: 10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="w-8 h-8 bg-black dark:bg-white text-white dark:text-black flex items-center justify-center font-light text-sm">
                      {stage.num}
                    </div>
                    <div>
                      <h4 className="font-medium text-black dark:text-white mb-2">{stage.title}</h4>
                      <p className="text-gray-600 dark:text-gray-400 font-light">{stage.desc}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
              
              {/* Mobile slider */}
              <div className="md:hidden">
                <div className="overflow-hidden">
                  <motion.div 
                    className="flex"
                    animate={{ x: -currentStageSlide * 100 + '%' }}
                    transition={{ type: "spring", stiffness: 300, damping: 30 }}
                  >
                    {stages.map((stage, index) => (
                      <div key={index} className="w-full flex-shrink-0 px-4">
                        <motion.div
                          className="flex items-start space-x-4 p-6 bg-white dark:bg-gray-900 shadow-lg"
                          whileHover={{ scale: 1.01 }}
                          transition={{ duration: 0.2 }}
                        >
                          <div className="w-8 h-8 bg-black dark:bg-white text-white dark:text-black flex items-center justify-center font-light text-sm">
                            {stage.num}
                          </div>
                          <div>
                            <h4 className="font-medium text-black dark:text-white mb-2">{stage.title}</h4>
                            <p className="text-gray-600 dark:text-gray-400 font-light">{stage.desc}</p>
                          </div>
                        </motion.div>
                      </div>
                    ))}
                  </motion.div>
                </div>
                
                {/* Navigation */}
                <div className="flex justify-center mt-6 space-x-4">
                  <Button
                    variant="outline"
                    onClick={() => setCurrentStageSlide(Math.max(0, currentStageSlide - 1))}
                    disabled={currentStageSlide === 0}
                    className="font-light"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setCurrentStageSlide(Math.min(stages.length - 1, currentStageSlide + 1))}
                    disabled={currentStageSlide === stages.length - 1}
                    className="font-light"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
                
                {/* Dots */}
                <div className="flex justify-center mt-4 space-x-2">
                  {stages.map((_, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentStageSlide(index)}
                      className={`w-2 h-2 rounded-full transition-all duration-300 ${
                        index === currentStageSlide 
                          ? 'bg-black dark:bg-white' 
                          : 'bg-gray-300 dark:bg-gray-600'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </ContentBlock>

            {/* What you get */}
            <ContentBlock delay={0.8} image="https://images.pexels.com/photos/5428836/pexels-photo-5428836.jpeg?auto=compress&cs=tinysrgb&w=800&h=600&dpr=1" reverse>
              <h2 className="text-3xl md:text-4xl font-thin mb-8 text-black dark:text-white">
                Что вы получите
              </h2>
              <ul className="space-y-4">
                {[
                  "осознание своих скрытых сценариев и ролей",
                  "проживание теневой части и доступ к новому ресурсу",
                  "развитие гибкости и новые модели реагирования",
                  "усиление сильных сторон и поддержка уязвимых",
                  "опыт честной обратной связи и близости",
                  "больше свободы, ясности и уверенности в жизни"
                ].map((item, index) => (
                  <motion.li
                    key={index}
                    className="flex items-start space-x-3 text-gray-700 dark:text-gray-300 font-light"
                    whileHover={{ x: 10 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="w-2 h-2 bg-black dark:bg-white mt-3 flex-shrink-0"></div>
                    <span>{item};</span>
                  </motion.li>
                ))}
              </ul>
            </ContentBlock>

            {/* Conditions */}
            <ContentBlock delay={1.0}>
              <Card className="bg-gray-50 dark:bg-gray-900 border-gray-200 dark:border-gray-700 shadow-2xl">
                <CardContent className="p-8">
                  <h2 className="text-3xl md:text-4xl font-thin mb-8 text-black dark:text-white text-center">
                    Условия участия
                  </h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                      {[
                        { icon: DollarSign, label: "Стоимость", value: "100 000 ₽ за весь курс" },
                        { icon: CreditCard, label: "Оплата", value: "в 2 этапа (50 000 ₽ + 50 000 ₽)" },
                        { icon: MapPin, label: "Формат", value: "Zoom, 1 раз в неделю, 3 часа" }
                      ].map((item, index) => (
                        <div key={index} className="flex items-start space-x-4">
                          <item.icon className="w-5 h-5 text-black dark:text-white mt-1" />
                          <div>
                            <h4 className="font-medium text-black dark:text-white">{item.label}:</h4>
                            <p className="text-gray-600 dark:text-gray-400 font-light">{item.value}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="space-y-6">
                      {[
                        { icon: Users, label: "Группа", value: "максимум 10 участников, закрытая" },
                        { icon: UserCheck, label: "Вход", value: "только через предварительное интервью" }
                      ].map((item, index) => (
                        <div key={index} className="flex items-start space-x-4">
                          <item.icon className="w-5 h-5 text-black dark:text-white mt-1" />
                          <div>
                            <h4 className="font-medium text-black dark:text-white">{item.label}:</h4>
                            <p className="text-gray-600 dark:text-gray-400 font-light">{item.value}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </ContentBlock>

            {/* Final message and CTA */}
            <ContentBlock delay={1.2}>
              <div className="text-center space-y-8">
                <p className="text-xl font-light text-gray-700 dark:text-gray-300 leading-relaxed max-w-2xl mx-auto">
                  После прохождения группы начинается новая страница вашей жизни. И она вам точно понравится.
                </p>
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
            serviceName="Групповая терапия"
          />
        )}
      </div>
    </ThemeProvider>
  );
}