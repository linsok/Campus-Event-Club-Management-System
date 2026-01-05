// src/components/Events/EventCard.js
import React from 'react';
import { getEventStatus, getStatusColor, getStatusText, getPriceDisplay, getPriceClass } from '../../utils/helpers';
import { formatDate, formatTime } from '../../utils/helpers';

const EventCard = ({ event, onClick }) => {
  const status = getEventStatus(event);
  const statusColor = getStatusColor(status);
  const statusText = getStatusText(status);
  const priceDisplay = getPriceDisplay(event);
  const priceClass = getPriceClass(event.ticketType);
  
  return (
    <div className="event-card" onClick={onClick}>
      <img src={event.image} alt={event.title} className="event-image" />
      <div className="event-content">
        <span className="event-category">{event.category}</span>
        <h3 className="event-title">{event.title}</h3>
        <div className="event-meta">
          <div><i className="fas fa-calendar"></i> {formatDate(event.date)}</div>
          <div><i className="fas fa-clock"></i> {formatTime(event.time)}</div>
          <div><i className="fas fa-map-marker-alt"></i> {event.venue}</div>
          <div><i className="fas fa-users"></i> {event.club}</div>
        </div>
        <div className="event-footer">
          <span className={`event-capacity ${statusColor}`}>
            {event.registered}/{event.capacity} - {statusText}
          </span>
          <span className={`event-price ${priceClass}`}>
            {priceDisplay}
          </span>
        </div>
      </div>
    </div>
  );
};

export default EventCard;