"use client";

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AdminBookingModal } from './AdminBookingModal';
import { BlockTimeModal } from './BlockTimeModal';
import { UnblockModal } from './UnblockModal';
import { BlockDayModal } from './BlockDayModal';
import { format, addWeeks, subWeeks, startOfWeek, addDays, addMinutes } from 'date-fns';
import { ru } from 'date-fns/locale';

interface Booking {
  id: string;
  service_type: 'individual' | 'couple' | 'supervision';
  client_name: string;
  client_contact: string;
  booking_date: string;
  booking_time: string;
  status: string;
  payment_status?: string;
}

interface BlockedTime {
  id: string;
  date: string;
  time?: string | null;
  all_day?: boolean;
}

interface SlotData {
  type: 'free' | 'booking' | 'blocked' | 'weekend';
  booking?: Booking;
  blocked?: BlockedTime;
  color: string;
}

export const CalendarTab: React.FC = () => {
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [blockedTimes, setBlockedTimes] = useState<BlockedTime[]>([]);
  const [debugInfo, setDebugInfo] = useState<{
    bookingsCount: number;
    blockedCount: number;
    lastUpdate: string;
    error?: string;
  }>({
    bookingsCount: 0,
    blockedCount: 0,
    lastUpdate: ''
  });
  const [selectedBooking, setSelectedBooking] = useState<Booking | null>(null);
  const [showBlockModal, setShowBlockModal] = useState(false);
  const [showUnblockModal, setShowUnblockModal] = useState(false);
  const [showBlockDayModal, setShowBlockDayModal] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<{ date: string; time: string } | null>(null);
  const [selectedBlockedItem, setSelectedBlockedItem] = useState<{ id: string; date: string; time?: string } | null>(null);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [workHours, setWorkHours] = useState({ start: '09:00', end: '18:00' });
  const [weekendDays, setWeekendDays] = useState<number[]>([]);
  const [loading, setLoading] = useState(false);

  // Slots map
  const [slotsMap, setSlotsMap] = useState<Map<string, SlotData>>(new Map());

  // --- helper: нормализуем время типа "09:00:00" -> "09:00" (без секунд) ---
  const normalizeTimeString = (t?: string | null) => {
    if (!t) return t;
    // ожидаем "HH:mm:ss" или "HH:mm"
    const parts = t.split(':');
    if (parts.length >= 2) return `${parts[0].padStart(2, '0')}:${parts[1].padStart(2, '0')}`;
    return t;
  };

  // --- loadData с нормализацией времени ---
  const loadData = async (signal?: AbortSignal) => {
    setLoading(true);
    setDebugInfo(prev => ({ ...prev, error: undefined }));

    try {
      const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 });
      const weekEnd = addDays(weekStart, 6);

      console.log('Loading data for week:', format(weekStart, 'yyyy-MM-dd'), 'to', format(weekEnd, 'yyyy-MM-dd'));

      const [bookingsResponse, blockedResponse, settingsResponse] = await Promise.all([
        fetch(`/api/bookings?startDate=${format(weekStart, 'yyyy-MM-dd')}&endDate=${format(weekEnd, 'yyyy-MM-dd')}`, { signal }),
        fetch(`/api/blocked-times?startDate=${format(weekStart, 'yyyy-MM-dd')}&endDate=${format(weekEnd, 'yyyy-MM-dd')}`, { signal }),
        fetch('/api/settings', { signal })
      ]);

      if (!bookingsResponse.ok || !blockedResponse.ok || !settingsResponse.ok) {
        throw new Error('Failed to fetch data');
      }

      const [bookingsDataRaw, blockedDataRaw, settingsData] = await Promise.all([
        bookingsResponse.json(),
        blockedResponse.json(),
        settingsResponse.json()
      ]);

      console.log('API: Bookings data:', bookingsDataRaw);
      console.log('API: Blocked times data:', blockedDataRaw);
      // Нормализуем bookings и blockedTimes: убираем секунды из времени
      const bookingsData: Booking[] = Array.isArray(bookingsDataRaw)
        ? bookingsDataRaw.map((b: any) => ({
            ...b,
            booking_time: normalizeTimeString(b.booking_time),
            booking_date: b.booking_date, // предполагаем формат yyyy-MM-dd
          }))
        : [];

      const blockedData: BlockedTime[] = Array.isArray(blockedDataRaw)
        ? blockedDataRaw.map((bt: any) => ({
            ...bt,
            time: bt.time ? normalizeTimeString(bt.time) : bt.time,
            all_day: !!bt.all_day
          }))
        : [];

      setBookings(bookingsData);
      setBlockedTimes(blockedData);

      // settings parsing (поддерживаем два формата)
      if (Array.isArray(settingsData)) {
        const startTime = settingsData.find((s: any) => s.key === 'work_hours_start')?.value || '09:00';
        const endTime = settingsData.find((s: any) => s.key === 'work_hours_end')?.value || '18:00';
        const weekends = settingsData.find((s: any) => s.key === 'weekend_days')?.value || '0,6';
        
        setWorkHours({ start: startTime, end: endTime });
        setWeekendDays(typeof weekends === 'string' ? weekends.split(',').map(Number) : Array.isArray(weekends) ? weekends.map(Number) : [0,6]);
      } else if (settingsData && typeof settingsData === 'object') {
        const startTime = settingsData.work_hours_start || '09:00';
        const endTime = settingsData.work_hours_end || '18:00';
        const weekends = settingsData.weekend_days ?? '0,6';
        setWorkHours({ start: startTime, end: endTime });
        setWeekendDays(typeof weekends === 'string' ? weekends.split(',').map(Number) : Array.isArray(weekends) ? weekends.map(Number) : [0,6]);
      }

      setDebugInfo({
        bookingsCount: bookingsData.length,
        blockedCount: blockedData.length,
        lastUpdate: new Date().toLocaleTimeString(),
        error: undefined
      });
    } catch (error: any) {
      if (error?.name === 'AbortError') {
        // cancelled
        return;
      }
      console.error('Error loading calendar data:', error);
      setDebugInfo(prev => ({
        ...prev,
        error: error instanceof Error ? error.message : 'Unknown error',
        lastUpdate: new Date().toLocaleTimeString()
      }));
    } finally {
      setLoading(false);
    }
  };

  // loadData на монтирование и при смене currentWeek
  useEffect(() => {
    const ac = new AbortController();
    loadData(ac.signal);
    return () => ac.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentWeek]);

  // --- getWeekDays memoized ---
  const weekDays = React.useMemo(() => {
    const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 });
    return Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  }, [currentWeek]);

  // --- getTimeSlots: поддержка минут и интервала (по умолчанию 60) ---
  const getTimeSlots = React.useCallback((intervalMinutes = 60) => {
    const slots: string[] = [];
    const [startH, startM] = workHours.start.split(':').map(Number);
    const [endH, endM] = workHours.end.split(':').map(Number);

    const start = new Date();
    start.setHours(startH, startM, 0, 0);
    const end = new Date();
    end.setHours(endH, endM, 0, 0);

    if (start >= end) return slots;

    let cur = new Date(start);
    while (cur < end) {
      slots.push(format(cur, 'HH:mm'));
      cur = addMinutes(cur, intervalMinutes);
    }
    return slots;
  }, [workHours]);

  // --- isDayBlocked (учёт all_day и количества заблокированных слотов) ---
  const isDayBlocked = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    const dayOfWeek = date.getDay();

    if (weekendDays.includes(dayOfWeek)) return true;

    // есть ли запись all_day
    if (blockedTimes.some(bt => bt.date === dateStr && (bt.all_day || !bt.time))) return true;

    const timeSlots = getTimeSlots();
    const blockedSlotsForDay = blockedTimes.filter(bt => bt.date === dateStr && bt.time);
    return blockedSlotsForDay.length >= timeSlots.length;
  };

  // --- createSlotsMap: индексируем bookings/blockeds и создаём Map ---
  const createSlotsMap = React.useCallback(() => {
    const newSlotsMap = new Map<string, SlotData>();
    const timeSlots = getTimeSlots();

    // Индекс booking по ключу "yyyy-MM-dd-HH:mm"
    const bookingIndex = new Map<string, Booking[]>();
    bookings.forEach(b => {
      const timeNorm = normalizeTimeString(b.booking_time);
      const key = `${b.booking_date}-${timeNorm}`;
      if (!bookingIndex.has(key)) bookingIndex.set(key, []);
      bookingIndex.get(key)!.push(b);
    });

    // Индекс blocked по ключу
    const blockedIndex = new Map<string, BlockedTime[]>();
    blockedTimes.forEach(bt => {
      if (!bt.time || bt.all_day) {
        // special handling for full-day blocks: mark special key date-all
        const keyAll = `${bt.date}-__ALL__`;
        if (!blockedIndex.has(keyAll)) blockedIndex.set(keyAll, []);
        blockedIndex.get(keyAll)!.push(bt);
      }
      if (bt.time) {
        const key = `${bt.date}-${normalizeTimeString(bt.time)}`;
        if (!blockedIndex.has(key)) blockedIndex.set(key, []);
        blockedIndex.get(key)!.push(bt);
      }
    });

    weekDays.forEach(day => {
      const dayOfWeek = day.getDay();
      const dateStr = format(day, 'yyyy-MM-dd');

      timeSlots.forEach(time => {
        const slotKey = `${dateStr}-${time}`;

        // weekend
        if (weekendDays.includes(dayOfWeek)) {
          newSlotsMap.set(slotKey, {
            type: 'weekend',
            color: 'bg-gray-300 dark:bg-gray-600 text-gray-600 dark:text-gray-400'
          });
          return;
        }

        // full day blocked?
        if (blockedIndex.has(`${dateStr}-__ALL__`)) {
          newSlotsMap.set(slotKey, {
            type: 'blocked',
            blocked: blockedIndex.get(`${dateStr}-__ALL__`)![0],
            color: 'bg-gray-400 text-white'
          });
          return;
        }

        // booking
        const booked = bookingIndex.get(slotKey);
        if (booked && booked.length > 0) {
          // если несколько — берём первый; можно изменить логику
          const b = booked[0];
          if (b.status === 'confirmed') {
            let color = '';
            if (b.service_type === 'individual') color = 'bg-green-500 text-white';
            else if (b.service_type === 'couple') color = 'bg-yellow-500 text-white';
            else if (b.service_type === 'supervision') color = 'bg-orange-500 text-white';

            newSlotsMap.set(slotKey, {
              type: 'booking',
              booking: b,
              color
            });
            return;
          }
        }

        // blocked for this slot?
        const blockList = blockedIndex.get(slotKey);
        if (blockList && blockList.length > 0) {
          newSlotsMap.set(slotKey, {
            type: 'blocked',
            blocked: blockList[0],
            color: 'bg-gray-400 text-white'
          });
          return;
        }

        // free
        newSlotsMap.set(slotKey, {
          type: 'free',
          color: 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-900 dark:text-white'
        });
      });
    });

    setSlotsMap(newSlotsMap);
  }, [bookings, blockedTimes, weekendDays, weekDays, getTimeSlots]);

  // Пересоздаём карту слотов при изменении всех релевантных данных
  useEffect(() => {
    createSlotsMap();
  }, [createSlotsMap, bookings, blockedTimes, weekendDays, workHours, currentWeek]);

  // --- обработчики кликов ---
  const handleSlotClick = (date: Date, time: string) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    const slotKey = `${dateStr}-${time}`;
    const slotData = slotsMap.get(slotKey);

    if (!slotData) return;

    switch (slotData.type) {
      case 'booking':
        if (slotData.booking) {
          setSelectedBooking(slotData.booking);
        }
        break;
      case 'blocked':
        if (slotData.blocked) {
          setSelectedBlockedItem({
            id: slotData.blocked.id,
            date: dateStr,
            time
          });
          setShowUnblockModal(true);
        }
        break;
      case 'free':
        setSelectedSlot({ date: dateStr, time });
        setShowBlockModal(true);
        break;
      case 'weekend':
        // ничего
        break;
    }
  };

  const handleDayHeaderClick = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    const dayOfWeek = date.getDay();

    if (weekendDays.includes(dayOfWeek)) return;

    if (isDayBlocked(date)) {
      const dayBlockedTimes = blockedTimes.filter(bt => bt.date === dateStr);
      if (dayBlockedTimes.length > 0) {
        setSelectedBlockedItem({
          id: dayBlockedTimes[0].id,
          date: dateStr
        });
        setShowUnblockModal(true);
      }
    } else {
      setSelectedDay(dateStr);
      setShowBlockDayModal(true);
    }
  };

  // вычисления для рендера
  const timeSlots = getTimeSlots();

  // --- UI (ваш оригинальный рендер, только использует новые slotsMap) ---
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-light text-gray-900 dark:text-white">Календарь бронирования</h2>
        <div className="flex items-center space-x-4">
          {loading && (
            <div className="text-sm text-gray-500">Загрузка...</div>
          )}
          <Button
            variant="outline"
            onClick={() => setCurrentWeek(subWeeks(currentWeek, 1))}
            className="font-light"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="text-lg font-light">
            {format(weekDays[0], 'd MMM', { locale: ru })} - {format(weekDays[6], 'd MMM yyyy', { locale: ru })}
          </span>
          <Button
            variant="outline"
            onClick={() => setCurrentWeek(addWeeks(currentWeek, 1))}
            className="font-light"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 shadow-lg overflow-hidden rounded-lg">
        <div className="grid grid-cols-8 border-b border-gray-200 dark:border-gray-700">
          <div className="p-4 bg-gray-50 dark:bg-gray-900 font-medium text-center">Время</div>
          {weekDays.map((day) => {
            const isWeekend = weekendDays.includes(day.getDay());
            const isBlocked = isDayBlocked(day);

            return (
              <div 
                key={day.toISOString()} 
                className={`p-4 bg-gray-50 dark:bg-gray-900 font-medium text-center transition-colors ${
                  !isWeekend ? 'cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800' : ''
                } ${
                  isBlocked ? 'bg-gray-300 dark:bg-gray-600' : ''
                }`}
                onClick={() => !isWeekend && handleDayHeaderClick(day)}
              >
                <div>{format(day, 'EEE', { locale: ru })}</div>
                <div className="text-sm text-gray-500">{format(day, 'd MMM')}</div>
                {isWeekend && (
                  <div className="text-xs text-gray-600 dark:text-gray-400 mt-1">Выходной</div>
                )}
                {isBlocked && !isWeekend && (
                  <div className="text-xs text-red-600 dark:text-red-400 mt-1">Заблокирован</div>
                )}
              </div>
            );
          })}
        </div>

        {timeSlots.map((time) => (
          <div key={time} className="grid grid-cols-8 border-b border-gray-200 dark:border-gray-700">
            <div className="p-4 bg-gray-50 dark:bg-gray-900 font-medium text-center">
              {time}
            </div>
            {weekDays.map((day) => {
              const dateStr = format(day, 'yyyy-MM-dd');
              const slotKey = `${dateStr}-${time}`;
              const slotData = slotsMap.get(slotKey);

              if (!slotData) {
                return (
                  <div
                    key={slotKey}
                    className="p-4 bg-gray-100 dark:bg-gray-700 min-h-[60px] flex items-center justify-center"
                  >
                    <span className="text-xs text-gray-500">Загрузка...</span>
                  </div>
                );
              }

              return (
                <motion.div
                  key={slotKey}
                  className={`p-4 cursor-pointer transition-all duration-200 ${slotData.color} min-h-[60px] flex flex-col justify-center`}
                  onClick={() => handleSlotClick(day, time)}
                  whileHover={{ scale: slotData.type !== 'weekend' ? 1.02 : 1 }}
                  whileTap={{ scale: slotData.type !== 'weekend' ? 0.98 : 1 }}
                >
                  {slotData.type === 'booking' && slotData.booking && (
                    <div className="text-xs font-medium">
                      <div className="truncate">{slotData.booking.client_name}</div>
                      <div className="text-xs opacity-75">
                        {slotData.booking.payment_status === 'paid' ? 'Оплачено' : 'Не оплачено'}
                      </div>
                    </div>
                  )}
                  {slotData.type === 'blocked' && (
                    <div className="text-xs font-medium text-center">
                      Заблокировано
                    </div>
                  )}
                  {slotData.type === 'weekend' && (
                    <div className="text-xs font-medium text-center">
                      Выходной
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-6 text-sm">
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-green-500"></div>
          <span>Индивидуальная</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-yellow-500"></div>
          <span>Парная</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-orange-500"></div>
          <span>Супервизия</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-gray-400"></div>
          <span>Заблокировано</span>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-4 h-4 bg-gray-300"></div>
          <span>Выходной</span>
        </div>
      </div>

      {/* Debug Info */}
      <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded-lg">
        <h3 className="text-lg font-medium mb-2">Отладочная информация</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          <div>
            <span className="font-medium">Бронирования:</span>
            <span className="ml-2">{debugInfo.bookingsCount}</span>
          </div>
          <div>
            <span className="font-medium">Заблокировано:</span>
            <span className="ml-2">{debugInfo.blockedCount}</span>
          </div>
          <div>
            <span className="font-medium">Обновлено:</span>
            <span className="ml-2">{debugInfo.lastUpdate}</span>
          </div>
          <div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => { const ac = new AbortController(); loadData(ac.signal); }}
              disabled={loading}
              className="font-light"
            >
              Обновить
            </Button>
          </div>
        </div>
        {debugInfo.error && (
          <div className="mt-2 text-red-600 text-sm">
            Ошибка: {debugInfo.error}
          </div>
        )}
      </div>

      {/* Current Data Display */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
          <h3 className="text-lg font-medium mb-3">Текущие бронирования</h3>
          {bookings.length === 0 ? (
            <p className="text-gray-500">Нет бронирований</p>
          ) : (
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {bookings.map((booking) => (
                <div key={booking.id} className="text-sm p-2 bg-gray-50 dark:bg-gray-700 rounded">
                  <div className="font-medium">{booking.client_name}</div>
                  <div className="text-gray-600 dark:text-gray-400">
                    {booking.booking_date} в {booking.booking_time} - {booking.service_type}
                  </div>
                  <div className={`text-xs ${booking.payment_status === 'paid' ? 'text-green-600' : 'text-red-600'}`}>
                    {booking.payment_status === 'paid' ? 'Оплачено' : 'Не оплачено'}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow">
          <h3 className="text-lg font-medium mb-3">Заблокированное время</h3>
          {blockedTimes.length === 0 ? (
            <p className="text-gray-500">Нет заблокированного времени</p>
          ) : (
            <div className="space-y-2 max-h-40 overflow-y-auto">
              {blockedTimes.map((blocked) => (
                <div key={blocked.id} className="text-sm p-2 bg-gray-50 dark:bg-gray-700 rounded">
                  <div className="font-medium">{blocked.date}{blocked.time ? ` в ${blocked.time}` : ' (весь день)'}</div>
                  <div className="text-gray-600 dark:text-gray-400 text-xs">
                    ID: {blocked.id}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Modals (как были) */}
      {selectedBooking && (
        <AdminBookingModal
          booking={selectedBooking}
          onClose={() => setSelectedBooking(null)}
          onUpdate={() => { const ac = new AbortController(); loadData(ac.signal); }}
        />
      )}

      {showBlockModal && selectedSlot && (
        <BlockTimeModal
          date={selectedSlot.date}
          time={selectedSlot.time}
          onClose={() => {
            setShowBlockModal(false);
            setSelectedSlot(null);
          }}
          onBlock={() => { const ac = new AbortController(); loadData(ac.signal); }}
        />
      )}

      {showUnblockModal && selectedBlockedItem && (
        <UnblockModal
          item={selectedBlockedItem}
          onClose={() => {
            setShowUnblockModal(false);
            setSelectedBlockedItem(null);
          }}
          onUnblock={() => { const ac = new AbortController(); loadData(ac.signal); }}
        />
      )}

      {showBlockDayModal && selectedDay && (
        <BlockDayModal
          date={selectedDay}
          onClose={() => {
            setShowBlockDayModal(false);
            setSelectedDay(null);
          }}
          onBlock={() => { const ac = new AbortController(); loadData(ac.signal); }}
        />
      )}
    </div>
  );
};
