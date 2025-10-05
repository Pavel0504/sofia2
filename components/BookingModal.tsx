// BookingModal.tsx
"use client";

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format, addMinutes, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isToday } from 'date-fns';
import { ru } from 'date-fns/locale';
import { SuccessModal } from './SuccessModal';

interface BookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  serviceType?: 'individual' | 'couple' | 'supervision';
  showServiceSelect?: boolean;
  // optional: pass settings from parent to avoid extra settings fetch
  settingsFromParent?: { work_hours_start?: string; work_hours_end?: string; slot_interval?: number; weekend_days?: string | number[]; telegram_bot_token?: string; telegram_chat_id?: string };
}

type ServiceType = 'individual' | 'couple' | 'supervision';

interface Booking {
  id: string;
  service_type: ServiceType;
  client_name: string;
  client_contact: string;
  booking_date: string; // yyyy-MM-dd
  booking_time: string; // HH:mm or HH:mm:ss
  status: string;
  payment_status?: string;
}

interface BlockedTime {
  id: string;
  date: string; // yyyy-MM-dd
  time?: string | null; // HH:mm or HH:mm:ss or null for full day
  created_at?: string;
  all_day?: boolean;
}

export const BookingModal: React.FC<BookingModalProps> = ({
  isOpen,
  onClose,
  serviceType: initialServiceType,
  showServiceSelect = false,
  settingsFromParent
}) => {
  const [step, setStep] = useState<number>(1);
  const [name, setName] = useState('');
  const [contactMethod, setContactMethod] = useState<'phone' | 'telegram'>('phone');
  const [contactValue, setContactValue] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [serviceType, setServiceType] = useState<ServiceType>(initialServiceType || 'individual');

  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string>('');
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());

  const [monthBookings, setMonthBookings] = useState<Booking[]>([]);
  const [monthBlocked, setMonthBlocked] = useState<BlockedTime[]>([]);
  const [dateBookings, setDateBookings] = useState<Booking[]>([]);
  const [dateBlocked, setDateBlocked] = useState<BlockedTime[]>([]);

  const [workHours, setWorkHours] = useState({ start: '09:00', end: '18:00' });
  const [slotInterval, setSlotInterval] = useState<number>(60);
  const [weekendDays, setWeekendDays] = useState<number[]>([0, 6]);

  // telegram settings (optional)
  const [telegramBotToken, setTelegramBotToken] = useState<string | null>(null);
  const [telegramChatId, setTelegramChatId] = useState<string | null>(null);

  const [availableTimes, setAvailableTimes] = useState<string[]>([]);
  const [servicePrice, setServicePrice] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [loadingMonthData, setLoadingMonthData] = useState(false);
  const [loadingDateData, setLoadingDateData] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'now' | 'later'>('now');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [successBookingData, setSuccessBookingData] = useState<any>(null);

  const timeGridRef = useRef<HTMLDivElement | null>(null);

  const serviceNames: Record<ServiceType, string> = {
    individual: 'Индивидуальная консультация',
    couple: 'Парная консультация',
    supervision: 'Супервизия'
  };

  // normalize "HH:mm:ss" -> "HH:mm"
  const normalizeTimeString = (t?: string | null) => {
    if (!t) return '';
    const parts = t.split(':');
    if (parts.length >= 2) return `${parts[0].padStart(2, '0')}:${parts[1].padStart(2, '0')}`;
    return t;
  };

  // load settings once on open (or use parent-provided)
  useEffect(() => {
    if (!isOpen) return;
    if (settingsFromParent) {
      if (settingsFromParent.work_hours_start) setWorkHours(prev => ({ ...prev, start: settingsFromParent.work_hours_start! }));
      if (settingsFromParent.work_hours_end) setWorkHours(prev => ({ ...prev, end: settingsFromParent.work_hours_end! }));
      if (settingsFromParent.slot_interval) setSlotInterval(settingsFromParent.slot_interval);
      if (settingsFromParent.weekend_days) {
        const w = settingsFromParent.weekend_days;
        if (typeof w === 'string') setWeekendDays(w.split(',').map(Number));
        else setWeekendDays((w as number[]).map(Number));
      }
      if (settingsFromParent.telegram_bot_token) setTelegramBotToken(settingsFromParent.telegram_bot_token);
      if (settingsFromParent.telegram_chat_id) setTelegramChatId(settingsFromParent.telegram_chat_id);
      return;
    }

    let mounted = true;
    (async () => {
      try {
        const res = await fetch('/api/settings');
        if (!res.ok) return;
        const data = await res.json();
        if (!mounted) return;
        if (Array.isArray(data)) {
          const start = data.find((s:any) => s.key === 'work_hours_start')?.value;
          const end = data.find((s:any) => s.key === 'work_hours_end')?.value;
          const interval = data.find((s:any) => s.key === 'slot_interval')?.value;
          const weekends = data.find((s:any) => s.key === 'weekend_days')?.value;
          const bot = data.find((s:any) => s.key === 'telegram_bot_token')?.value;
          const chat = data.find((s:any) => s.key === 'telegram_chat_id')?.value;
          if (start) setWorkHours(prev => ({ ...prev, start }));
          if (end) setWorkHours(prev => ({ ...prev, end }));
          if (interval) setSlotInterval(Number(interval));
          if (weekends) setWeekendDays(typeof weekends === 'string' ? weekends.split(',').map(Number) : (Array.isArray(weekends) ? weekends.map(Number) : [0,6]));
          if (bot) setTelegramBotToken(bot);
          if (chat) setTelegramChatId(chat);
        }
      } catch (err) {
        // silent
      }
    })();
    return () => { mounted = false; };
  }, [isOpen, settingsFromParent]);

  // load month data on open/month change
  useEffect(() => {
    if (!isOpen) return;
    loadMonthData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, currentMonth]);

  // load date-specific data on date change
  useEffect(() => {
    if (!isOpen) return;
    if (!selectedDate) {
      setDateBookings([]);
      setDateBlocked([]);
      setAvailableTimes([]);
      return;
    }
    loadDateData(format(selectedDate, 'yyyy-MM-dd'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedDate]);

  // recompute available times when date-level data or settings change
  useEffect(() => {
    if (selectedDate) computeAvailableTimesForSelectedDate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateBookings, dateBlocked, workHours, slotInterval, selectedDate]);

  const loadMonthData = async () => {
    setLoadingMonthData(true);
    try {
      const monthStart = startOfMonth(currentMonth);
      const monthEnd = endOfMonth(currentMonth);

      const [bookingsRes, blockedRes] = await Promise.all([
        fetch(`/api/bookings?startDate=${format(monthStart, 'yyyy-MM-dd')}&endDate=${format(monthEnd, 'yyyy-MM-dd')}`),
        fetch(`/api/blocked-times?startDate=${format(monthStart, 'yyyy-MM-dd')}&endDate=${format(monthEnd, 'yyyy-MM-dd')}`)
      ]);

      const bookingsData = bookingsRes.ok ? await bookingsRes.json() : [];
      const blockedData = blockedRes.ok ? await blockedRes.json() : [];

      const parsedBookings: Booking[] = Array.isArray(bookingsData) ? bookingsData.map((b:any) => ({ ...b, booking_time: normalizeTimeString(b.booking_time) })) : [];
      const parsedBlocked: BlockedTime[] = Array.isArray(blockedData) ? blockedData.map((bt:any) => ({ ...bt, time: bt.time ? normalizeTimeString(bt.time) : bt.time, all_day: !!bt.all_day })) : [];

      setMonthBookings(parsedBookings);
      setMonthBlocked(parsedBlocked);
    } catch (err) {
      // silent
    } finally {
      setLoadingMonthData(false);
    }
  };

  const loadDateData = async (dateStr: string) => {
    setLoadingDateData(true);
    try {
      const [bookingsRes, blockedRes] = await Promise.all([
        fetch(`/api/bookings?startDate=${dateStr}&endDate=${dateStr}`),
        fetch(`/api/blocked-times?startDate=${dateStr}&endDate=${dateStr}`)
      ]);

      const bookingsData = bookingsRes.ok ? await bookingsRes.json() : [];
      const blockedData = blockedRes.ok ? await blockedRes.json() : [];

      const parsedBookings: Booking[] = Array.isArray(bookingsData) ? bookingsData.map((b:any) => ({ ...b, booking_time: normalizeTimeString(b.booking_time) })) : [];
      const parsedBlocked: BlockedTime[] = Array.isArray(blockedData) ? blockedData.map((bt:any) => ({ ...bt, time: bt.time ? normalizeTimeString(bt.time) : bt.time, all_day: !!bt.all_day })) : [];

      setDateBookings(parsedBookings);
      setDateBlocked(parsedBlocked);
    } catch (err) {
      setDateBookings([]);
      setDateBlocked([]);
    } finally {
      setLoadingDateData(false);
    }
  };

  const bookingsForDate = useMemo(() => {
    if (!selectedDate) return [];
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    const fromMonth = monthBookings.filter(b => b.booking_date === dateStr);
    const combined = [...fromMonth, ...dateBookings];
    const map = new Map<string, Booking>();
    combined.forEach(b => map.set(b.id, b));
    return Array.from(map.values());
  }, [monthBookings, dateBookings, selectedDate]);

  const blocksForDate = useMemo(() => {
    if (!selectedDate) return [];
    const dateStr = format(selectedDate, 'yyyy-MM-dd');
    const fromMonth = monthBlocked.filter(b => b.date === dateStr);
    const combined = [...fromMonth, ...dateBlocked];
    const map = new Map<string, BlockedTime>();
    combined.forEach(b => map.set(b.id, b));
    return Array.from(map.values());
  }, [monthBlocked, dateBlocked, selectedDate]);

  const generateTimeSlots = (intervalMinutes = slotInterval) => {
    const slots: string[] = [];
    const [startH, startM] = workHours.start.split(':').map(Number);
    const [endH, endM] = workHours.end.split(':').map(Number);
    const start = new Date();
    start.setHours(startH, startM || 0, 0, 0);
    const end = new Date();
    end.setHours(endH, endM || 0, 0, 0);
    if (start >= end) return slots;
    let cur = new Date(start);
    while (cur < end) {
      slots.push(format(cur, 'HH:mm'));
      cur = addMinutes(cur, intervalMinutes);
    }
    return slots;
  };

  const timeSlotsForDay = useMemo(() => generateTimeSlots(), [workHours, slotInterval]);

  const isWeekend = (date: Date) => weekendDays.includes(date.getDay());

  const isDateInPast = (date: Date) => {
    const today = new Date();
    const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const t = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    return d < t;
  };

  const isFullDayBlocked = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    const blocks = (monthBlocked.filter(b => b.date === dateStr) || []).concat(dateBlocked.filter(b => b.date === dateStr));
    return blocks.some(b => b.all_day || !b.time);
  };

  const isDayFullyBooked = (date: Date) => {
    const dateStr = format(date, 'yyyy-MM-dd');
    const bookedKeys = new Set<string>();
    monthBookings.filter(b => b.booking_date === dateStr).forEach(b => {
      const t = normalizeTimeString(b.booking_time);
      if (t) bookedKeys.add(`${dateStr}-${t}`);
    });
    monthBlocked.filter(b => b.date === dateStr).forEach(b => {
      const t = b.time ? normalizeTimeString(b.time) : null;
      if (t) bookedKeys.add(`${dateStr}-${t}`);
      else bookedKeys.add(`${dateStr}-__ALL__`);
    });
    dateBookings.forEach(b => {
      if (b.booking_date === dateStr) bookedKeys.add(`${dateStr}-${normalizeTimeString(b.booking_time)}`);
    });
    dateBlocked.forEach(b => {
      const t = b.time ? normalizeTimeString(b.time) : null;
      if (t) bookedKeys.add(`${dateStr}-${t}`);
      else bookedKeys.add(`${dateStr}-__ALL__`);
    });

    if (Array.from(bookedKeys).some(k => k.endsWith('__ALL__'))) return true;
    const slots = generateTimeSlots();
    return slots.length > 0 && slots.every(s => bookedKeys.has(`${dateStr}-${s}`));
  };

  const isTimeOccupied = (date: Date, time: string) => bookingsForDate.some(b => normalizeTimeString(b.booking_time) === time && b.status === 'confirmed');

  const isTimeBlocked = (date: Date, time: string) => {
    if (isFullDayBlocked(date)) return true;
    return blocksForDate.some(bt => bt.time && normalizeTimeString(bt.time) === time);
  };

  const computeAvailableTimesForSelectedDate = () => {
    if (!selectedDate) {
      setAvailableTimes([]);
      return;
    }
    const slots = generateTimeSlots();
    const times: string[] = [];
    for (const s of slots) {
      const occupied = isTimeOccupied(selectedDate, s);
      const blocked = isTimeBlocked(selectedDate, s);
      if (!occupied && !blocked) times.push(s);
    }
    setAvailableTimes(times);
  };

  useEffect(() => {
    if (selectedDate && !loadingDateData) {
      setTimeout(() => {
        timeGridRef.current?.focus();
      }, 50);
    }
  }, [selectedDate, loadingDateData]);

  useEffect(() => {
    if (!isOpen) return;
    loadServicePrice();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, serviceType]);

  const loadServicePrice = async () => {
    try {
      const res = await fetch(`/api/service-prices?serviceName=${serviceType}`);
      if (!res.ok) return;
      const data = await res.json();
      if (data && typeof data.price === 'number') setServicePrice(data.price);
    } catch {
      // silent
    }
  };

  const handleBooking = async () => {
    if (!selectedDate || !selectedTime) return;
    setLoading(true);
    try {
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      const [bRes, blRes] = await Promise.all([
        fetch(`/api/bookings?startDate=${dateStr}&endDate=${dateStr}`),
        fetch(`/api/blocked-times?startDate=${dateStr}&endDate=${dateStr}`)
      ]);
      const bData = bRes.ok ? await bRes.json() : [];
      const blData = blRes.ok ? await blRes.json() : [];

      const parsedBookings: Booking[] = Array.isArray(bData) ? bData.map((b:any) => ({ ...b, booking_time: normalizeTimeString(b.booking_time) })) : [];
      const parsedBlocked: BlockedTime[] = Array.isArray(blData) ? blData.map((bt:any) => ({ ...bt, time: bt.time ? normalizeTimeString(bt.time) : bt.time, all_day: !!bt.all_day })) : [];

      if (parsedBlocked.some(bt => bt.all_day || !bt.time)) { alert('День полностью заблокирован — выберите другую дату'); setLoading(false); return; }
      if (parsedBlocked.some(bt => bt.time && normalizeTimeString(bt.time) === selectedTime)) { alert('Выбранное время заблокировано админом'); setLoading(false); return; }
      if (parsedBookings.some(b => normalizeTimeString(b.booking_time) === selectedTime && b.status === 'confirmed')) { alert('Выбранное время уже занято'); setLoading(false); return; }

      // If payment now, redirect to payment
      if (paymentMethod === 'now') {
        const orderId = `booking-${serviceType}-${dateStr}-${selectedTime}-${Date.now()}`;
        const customerPhone = contactMethod === 'phone' ? contactPhone : '';

        const paymentResponse = await fetch('/api/prodamus/create-payment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            order_id: orderId,
            customer_phone: customerPhone,
            customer_email: '',
            customer_extra: JSON.stringify({
              type: 'booking',
              service_type: serviceType,
              client_name: name,
              client_contact: contactValue,
              booking_date: dateStr,
              booking_time: selectedTime
            }),
            products: [{
              name: serviceNames[serviceType],
              price: servicePrice,
              quantity: 1,
              sku: `${serviceType}-consultation`
            }]
          })
        });

        if (!paymentResponse.ok) throw new Error('Ошибка создания платежа');

        const { paymentLink } = await paymentResponse.json();
        window.location.href = paymentLink;
        return;
      }

      // If payment later, create booking directly
      const bookingData = {
        service_type: serviceType,
        client_name: name,
        client_contact: contactValue,
        booking_date: dateStr,
        booking_time: selectedTime,
        status: 'confirmed',
        payment_status: 'unpaid'
      };

      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(bookingData)
      });

      if (!res.ok) throw new Error('Server error while creating booking');

      await sendTelegramNotification(bookingData).catch(() => {});
      setSuccessBookingData({ ...bookingData, service_name: serviceNames[serviceType] });
      setShowSuccessModal(true);
    } catch (err:any) {
      alert(err?.message || 'Ошибка при создании бронирования');
    } finally {
      setLoading(false);
    }
  };

  const sendTelegramNotification = async (booking: {
    service_type: ServiceType;
    client_name: string;
    booking_date: string;
    booking_time: string;
  }) => {
    try {
      const botToken = telegramBotToken;
      const chatId = telegramChatId;
      if (!botToken || !chatId) return;
      const message = `🔔 Новое бронирование!\n\n👤 ${booking.client_name}\n🎯 ${serviceNames[booking.service_type]}\n📅 ${format(new Date(booking.booking_date), 'd MMMM yyyy', { locale: ru })}\n⏰ ${booking.booking_time}`;
      // In this client app we just simulate sending; real sending should happen server-side
      console.log('Telegram notification (simulated):', message);
    } catch {
      // ignore
    }
  };

  const resetForm = () => {
    setStep(1);
    setName('');
    setContactMethod('phone');
    setContactValue('');
    setSelectedDate(null);
    setSelectedTime('');
    setCurrentMonth(new Date());
    setAvailableTimes([]);
    setDateBookings([]);
    setDateBlocked([]);
    setMonthBookings([]);
    setMonthBlocked([]);
    setShowSuccessModal(false);
  };

  const monthDays = eachDayOfInterval({
    start: startOfMonth(currentMonth),
    end: endOfMonth(currentMonth)
  });

  if (!isOpen) return null;

  return (
    <>
      <Dialog open={isOpen} onOpenChange={() => { onClose(); resetForm(); }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-light">Запись на консультацию</DialogTitle>
          </DialogHeader>

          <div className="space-y-6">
            {step === 1 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Ваше имя *</label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Введите ваше имя" className="font-light" />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Контакт *</label>
                  <div className="flex space-x-2 mb-2">
                    <Button type="button" variant={contactMethod === 'phone' ? 'default' : 'outline'} onClick={() => { setContactMethod('phone'); setContactValue(''); }} className="font-light">Телефон</Button>
                    <Button type="button" variant={contactMethod === 'telegram' ? 'default' : 'outline'} onClick={() => { setContactMethod('telegram'); setContactValue('@'); }} className="font-light">Telegram</Button>
                  </div>
                  <Input value={contactValue} onChange={(e) => {
                    const v = e.target.value;
                    if (contactMethod === 'phone') {
                      const numbers = v.replace(/\D/g, '');
                      setContactPhone(numbers);
                      // Format for display
                      if (numbers.length === 0) {
                        setContactValue('');
                      } else if (numbers.length <= 1) {
                        setContactValue(`+7 (${numbers}`);
                      } else if (numbers.length <= 4) {
                        setContactValue(`+7 (${numbers.slice(1, 4)}`);
                      } else if (numbers.length <= 7) {
                        setContactValue(`+7 (${numbers.slice(1, 4)}) ${numbers.slice(4, 7)}`);
                      } else if (numbers.length <= 9) {
                        setContactValue(`+7 (${numbers.slice(1, 4)}) ${numbers.slice(4, 7)}-${numbers.slice(7, 9)}`);
                      } else {
                        setContactValue(`+7 (${numbers.slice(1, 4)}) ${numbers.slice(4, 7)}-${numbers.slice(7, 9)}-${numbers.slice(9, 11)}`);
                      }
                    } else {
                      setContactValue(v.startsWith('@') ? v : `@${v.replace('@','')}`);
                      setContactPhone('');
                    }
                  }} placeholder={contactMethod === 'phone' ? '+7 (999) 123-45-67' : '@username'} className="font-light" />
                </div>

                {showServiceSelect && (
                  <div>
                    <label className="block text-sm font-medium mb-2">Услуга *</label>
                    <Select value={serviceType} onValueChange={(value: any) => setServiceType(value)}>
                      <SelectTrigger className="font-light"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="individual">Индивидуальная консультация</SelectItem>
                        <SelectItem value="couple">Парная консультация</SelectItem>
                        <SelectItem value="supervision">Супервизия</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                <div className="flex justify-end">
                  <Button onClick={() => setStep(2)} disabled={!name.trim() || !contactValue.trim()} className="font-light">Далее</Button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-medium">Выберите месяц</h3>
                    <div className="flex space-x-2">
                      <Button variant="outline" onClick={() => setCurrentMonth(subMonths(currentMonth, 1))} className="font-light">←</Button>
                      <span className="px-4 py-2 text-sm">{format(currentMonth, 'LLLL yyyy', { locale: ru })}</span>
                      <Button variant="outline" onClick={() => setCurrentMonth(addMonths(currentMonth, 1))} className="font-light">→</Button>
                    </div>
                  </div>

                  <div className="grid grid-cols-7 gap-2 mb-4">
                    {['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map(day => (
                      <div key={day} className="text-center text-sm font-medium p-2">{day}</div>
                    ))}

                    {monthDays.map(date => {
                      const disabled = isDateInPast(date) || isWeekend(date) || !isSameMonth(date, currentMonth) || isFullDayBlocked(date) || isDayFullyBooked(date);
                      const selected = selectedDate && format(selectedDate, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd');

                      return (
                        <Button
                          key={date.toISOString()}
                          variant={selected ? 'default' : 'outline'}
                          onClick={() => setSelectedDate(date)}
                          disabled={disabled}
                          className={`h-10 font-light ${!isSameMonth(date, currentMonth) ? 'opacity-30' : ''} ${isToday(date) ? 'ring-2 ring-blue-500' : ''} ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
                          title={disabled ? (isFullDayBlocked(date) ? 'Заблокирован' : isDateInPast(date) ? 'В прошлом' : isWeekend(date) ? 'Выходной' : 'Нет свободных слотов') : format(date, 'd MMMM yyyy', { locale: ru })}
                        >
                          {format(date, 'd')}
                        </Button>
                      );
                    })}
                  </div>
                </div>

                {selectedDate && (
                  <div>
                    <h3 className="text-lg font-medium mb-4">Доступное время</h3>

                    {loadingDateData ? (
                      <div className="text-sm text-gray-500">Загрузка доступных слотов...</div>
                    ) : (
                      <div ref={timeGridRef} tabIndex={-1}>
                        {timeSlotsForDay.length === 0 ? (
                          <div className="text-sm text-gray-500">Рабочее время не задано</div>
                        ) : (
                          <div className="grid grid-cols-4 gap-2">
                            {timeSlotsForDay.map(slot => {
                              const disabled = isTimeOccupied(selectedDate, slot) || isTimeBlocked(selectedDate, slot) || isDateInPast(selectedDate) || isWeekend(selectedDate) || isFullDayBlocked(selectedDate);
                              const endHour = (parseInt(slot.split(':')[0], 10) + 1).toString().padStart(2, '0');
                              const end = `${endHour}:00`;
                              const selected = selectedTime === slot;
                              const classes = disabled
                                ? 'inline-flex items-center justify-center rounded-md text-sm disabled:opacity-50 border bg-gray-100 text-gray-400 h-10 px-4 py-2'
                                : (selected
                                    ? 'inline-flex items-center justify-center rounded-md text-sm border bg-primary text-primary-foreground h-10 px-4 py-2'
                                    : 'inline-flex items-center justify-center rounded-md text-sm border bg-background hover:bg-accent h-10 px-4 py-2');

                              return (
                                <button
                                  key={slot}
                                  type="button"
                                  disabled={disabled}
                                  className={classes + ' font-light'}
                                  onClick={() => { if (!disabled) setSelectedTime(slot); }}
                                  title={disabled ? (isTimeBlocked(selectedDate, slot) ? 'Заблокировано' : 'Занято') : `${slot}-${end}`}
                                >
                                  {slot}-{end}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}

                    <div className="text-xs text-gray-500 mt-2">Интервал: {slotInterval} мин • Рабочее время: {workHours.start} — {workHours.end}</div>
                  </div>
                )}

                <div className="flex justify-between">
                  <Button variant="outline" onClick={() => setStep(1)} className="font-light">Назад</Button>
                  <Button onClick={() => setStep(3)} disabled={!selectedDate || !selectedTime} className="font-light">Далее</Button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-4">
                <div className="bg-gray-50 dark:bg-gray-800 p-6 space-y-2">
                  <h3 className="text-lg font-medium">Подтверждение записи</h3>
                  <p>Вы хотите записаться на <strong>{serviceNames[serviceType]}</strong></p>
                  <p><strong>Дата:</strong> {selectedDate && format(selectedDate, 'd MMMM yyyy', { locale: ru })}</p>
                  <p><strong>Время:</strong> {selectedTime}-{selectedTime && (parseInt(selectedTime.split(':')[0]) + 1).toString().padStart(2, '0')}:00</p>
                  <p className="text-xl font-medium">Стоимость услуги: {servicePrice.toLocaleString()} ₽</p>
                </div>

                <div className="bg-gray-50 dark:bg-gray-800 p-4">
                  <h4 className="font-medium mb-3">Способ оплаты:</h4>
                  <div className="space-y-2">
                    <label className="flex items-center space-x-2">
                      <input type="radio" name="payment" value="now" checked={paymentMethod === 'now'} onChange={() => setPaymentMethod('now')} />
                      <span>Оплатить сейчас</span>
                    </label>
                    <label className="flex items-center space-x-2">
                      <input type="radio" name="payment" value="later" checked={paymentMethod === 'later'} onChange={() => setPaymentMethod('later')} />
                      <span>Оплатить позже</span>
                    </label>
                  </div>
                </div>

                <div className="flex justify-between">
                  <Button variant="outline" onClick={() => setStep(2)} className="font-light">Назад</Button>
                  <div className="space-x-2">
                    <Button onClick={handleBooking} disabled={loading} className={`font-light ${paymentMethod === 'now' ? 'bg-green-600 hover:bg-green-700' : 'bg-blue-600 hover:bg-blue-700'}`}>
                      {loading ? (paymentMethod === 'now' ? 'Оплата...' : 'Бронирование...') : (paymentMethod === 'now' ? 'Оплатить' : 'Забронировать')}
                    </Button>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {showSuccessModal && successBookingData && (
        <SuccessModal
          isOpen={showSuccessModal}
          onClose={() => {
            setShowSuccessModal(false);
            onClose();
            resetForm();
          }}
          bookingData={successBookingData}
        />
      )}
    </>
  );
};
