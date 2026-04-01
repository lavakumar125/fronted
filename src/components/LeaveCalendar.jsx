import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import './LeaveCalendar.css';

const LeaveCalendar = ({ approvedLeaves }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const daysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year, month) => new Date(year, month, 1).getDay();

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const renderDays = () => {
    const days = [];
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const totalDays = daysInMonth(year, month);
    const startDay = firstDayOfMonth(year, month);

    // Padding for first day of the month
    for (let i = 0; i < startDay; i++) {
      days.push(<div key={`empty-${i}`} className="calendar-day empty"></div>);
    }

    for (let day = 1; day <= totalDays; day++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
      
      // Check if this day is part of an approved leave
      const isLeave = approvedLeaves.some(leave => {
        const start = new Date(leave.startDate);
        const end = new Date(leave.endDate);
        const current = new Date(dateStr);
        return current >= start && current <= end;
      });

      const isToday = new Date().toDateString() === new Date(dateStr).toDateString();

      days.push(
        <div key={day} className={`calendar-day ${isLeave ? 'is-leave' : ''} ${isToday ? 'is-today' : ''}`}>
          <span className="day-number">{day}</span>
          {isLeave && <div className="leave-marker"></div>}
        </div>
      );
    }

    return days;
  };

  return (
    <div className="calendar-container glass-card">
      <div className="calendar-header">
        <h3>{monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}</h3>
        <div className="calendar-nav">
          <button onClick={prevMonth} className="nav-btn"><ChevronLeft size={20} /></button>
          <button onClick={nextMonth} className="nav-btn"><ChevronRight size={20} /></button>
        </div>
      </div>
      <div className="calendar-weekdays">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="weekday">{day}</div>
        ))}
      </div>
      <div className="calendar-grid">
        {renderDays()}
      </div>
      <div className="calendar-legend">
        <div className="legend-item">
          <span className="dot leave"></span>
          <span>Approved Leave</span>
        </div>
        <div className="legend-item">
          <span className="dot today"></span>
          <span>Today</span>
        </div>
      </div>
    </div>
  );
};

export default LeaveCalendar;
