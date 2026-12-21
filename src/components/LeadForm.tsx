import { useState, type FormEvent } from 'react';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import type { Lead } from '../types';
import { sanitizePhone } from '../utils/format';

interface LeadFormProps {
  source: string;
  propertyId?: string;
  defaultLocation?: string;
  defaultConfig?: string;
  defaultBudget?: string;
  defaultMessage?: string;
  submitLabel?: string;
  compact?: boolean;
  onSubmitLead: (lead: Omit<Lead, 'id' | 'createdAt' | 'status'>) => void;
}

const LOCATION_OPTIONS = [
  'Colaba / Cuffe Parade / Fort',
  'Marine Drive / Nariman Point',
  'Worli / Lower Parel / Prabhadevi',
  'Dadar / Mahim / Byculla',
  'Bandra & Western Suburbs',
  'Other Mumbai Location',
];

const CONFIG_OPTIONS = ['1 BHK', '2 BHK', '3 BHK', '4 BHK', 'Penthouse / Large Format'];

const BUDGET_OPTIONS = ['₹1.5L - ₹2.0L', '₹2.0L - ₹2.5L', '₹2.5L - ₹3.5L', '₹3.5L+'];

export function LeadForm({
  source,
  propertyId,
  defaultLocation = '',
  defaultConfig = '',
  defaultBudget = '',
  defaultMessage = '',
  submitLabel = 'Submit Inquiry',
  compact = false,
  onSubmitLead,
}: LeadFormProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState(defaultLocation);
  const [config, setConfig] = useState(defaultConfig);
  const [budget, setBudget] = useState(defaultBudget);
  const [message, setMessage] = useState(defaultMessage);
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState<{ type: 'idle' | 'success' | 'error'; text: string }>({
    type: 'idle',
    text: '',
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (honeypot.trim() !== '') {
      setStatus({ type: 'success', text: 'Thank you — your request has been recorded.' });
      return;
    }

    const cleanPhone = sanitizePhone(phone);
    if (!name.trim() || !email.trim() || !location || !config || !budget) {
      setStatus({ type: 'error', text: 'Please fill in all required fields.' });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStatus({ type: 'error', text: 'Please enter a valid email address.' });
      return;
    }
    if (cleanPhone.length < 10) {
      setStatus({ type: 'error', text: 'Please enter a valid 10-digit mobile number.' });
      return;
    }

    onSubmitLead({
      name: name.trim(),
      phone: cleanPhone,
      email: email.trim(),
      location,
      config,
      budget,
      message: message.trim(),
      source,
      propertyId,
    });

    setStatus({
      type: 'success',
      text: "Request received — Bhavin will follow up shortly.",
    });
    setName('');
    setPhone('');
    setEmail('');
    setMessage(defaultMessage);
  };

  const inputClass =
    'w-full rounded-lg border border-hairline bg-alabaster px-3.5 py-2.5 text-sm text-charcoal placeholder:text-muted/60 focus:border-forest focus:bg-white focus:outline-none';
  const labelClass = 'mb-1.5 block text-[11px] font-medium uppercase tracking-wider text-muted';

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      <div className="hidden" aria-hidden="true">
        <label htmlFor={`website-${source}`}>Website</label>
        <input
          id={`website-${source}`}
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
        />
      </div>

      <div className={compact ? 'space-y-4' : 'grid gap-4 sm:grid-cols-2'}>
        <div>
          <label htmlFor={`name-${source}`} className={labelClass}>
            Full Name
          </label>
          <input
            id={`name-${source}`}
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your full name"
            className={inputClass}
            required
          />
        </div>
        <div>
          <label htmlFor={`phone-${source}`} className={labelClass}>
            Mobile / WhatsApp
          </label>
          <input
            id={`phone-${source}`}
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="10-digit number"
            className={`${inputClass} tabular-nums`}
            required
          />
        </div>
      </div>

      <div className={compact ? 'space-y-4' : 'grid gap-4 sm:grid-cols-2'}>
        <div>
          <label htmlFor={`email-${source}`} className={labelClass}>
            Email Address
          </label>
          <input
            id={`email-${source}`}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@company.com"
            className={inputClass}
            required
          />
        </div>
        <div>
          <label htmlFor={`location-${source}`} className={labelClass}>
            Area
          </label>
          <select
            id={`location-${source}`}
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            className={inputClass}
            required
          >
            <option value="">Select area</option>
            {LOCATION_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className={compact ? 'space-y-4' : 'grid gap-4 sm:grid-cols-2'}>
        <div>
          <label htmlFor={`config-${source}`} className={labelClass}>
            BHK Layout
          </label>
          <select
            id={`config-${source}`}
            value={config}
            onChange={(e) => setConfig(e.target.value)}
            className={inputClass}
            required
          >
            <option value="">Select layout</option>
            {CONFIG_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor={`budget-${source}`} className={labelClass}>
            Monthly Budget
          </label>
          <select
            id={`budget-${source}`}
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className={inputClass}
            required
          >
            <option value="">Select budget</option>
            {BUDGET_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor={`message-${source}`} className={labelClass}>
          Notes
        </label>
        <textarea
          id={`message-${source}`}
          rows={3}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Preferred floor, view, possession timeline..."
          className={inputClass}
        />
      </div>

      <button
        type="submit"
        className="w-full rounded-full bg-forest px-5 py-3 text-sm font-medium text-white hover:bg-forest-hover cursor-pointer"
      >
        {submitLabel}
      </button>

      {status.type !== 'idle' && (
        <div
          role="status"
          className={`flex items-start gap-2 rounded-lg border px-3.5 py-2.5 text-sm ${
            status.type === 'success'
              ? 'border-forest/20 bg-forest/5 text-forest'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          {status.type === 'success' ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{status.text}</span>
        </div>
      )}
    </form>
  );
}
