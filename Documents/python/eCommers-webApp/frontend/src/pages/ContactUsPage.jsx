import { useMemo, useState } from 'react';
import { submitContactQuery } from '../services/contactService.js';

const INITIAL_FORM = {
  name: '',
  email: '',
  phone: '',
  message: '',
};

function validateForm(values) {
  const errors = {};

  if (!values.name.trim()) {
    errors.name = 'Name is required.';
  }

  if (!values.email.trim()) {
    errors.email = 'Email is required.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email = 'Enter a valid email address.';
  }

  if (!values.phone.trim()) {
    errors.phone = 'Phone number is required.';
  } else if (!/^[0-9]{10}$/.test(values.phone)) {
    errors.phone = 'Phone number must be 10 digits.';
  }

  if (!values.message.trim()) {
    errors.message = 'Message is required.';
  } else if (values.message.trim().length < 10) {
    errors.message = 'Message must be at least 10 characters.';
  }

  return errors;
}

export default function ContactUsPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const errors = useMemo(() => validateForm(form), [form]);
  const isFormValid = Object.keys(errors).length === 0;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const handleBlur = (event) => {
    const { name } = event.target;
    setTouched((current) => ({ ...current, [name]: true }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setTouched({ name: true, email: true, phone: true, message: true });
    setErrorMessage('');
    setSuccessMessage('');

    if (!isFormValid) {
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await submitContactQuery(form);
      setSuccessMessage(response.data.detail || 'Your message was sent successfully.');
      setForm(INITIAL_FORM);
      setTouched({});
    } catch (error) {
      setErrorMessage(
        error.response?.data?.detail || 'Unable to submit your message. Please try again later.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="rounded-3xl bg-white p-8 shadow-sm">
        <div className="max-w-3xl space-y-4">
          <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Contact us</p>
          <h1 className="text-4xl font-semibold text-slate-900">We&apos;re here to help</h1>
          <p className="text-slate-600">
            Send us a message and our team will respond as soon as possible. Use the form to describe your question or issue, and we&apos;ll take care of the rest.
          </p>
        </div>
      </div>

      {errorMessage && (
        <div className="rounded-3xl bg-rose-50 p-5 text-sm text-rose-700 shadow-sm">{errorMessage}</div>
      )}
      {successMessage && (
        <div className="rounded-3xl bg-emerald-50 p-5 text-sm text-emerald-700 shadow-sm">{successMessage}</div>
      )}

      <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-3xl bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-semibold text-slate-900">Send a message</h2>
          <p className="mt-2 text-slate-600">Please provide your details and your message so we can respond quickly.</p>
          <form className="mt-8 space-y-6" onSubmit={handleSubmit} noValidate>
            <div className="grid gap-6 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-slate-700">Name</span>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-slate-900"
                  placeholder="Your name"
                  required
                />
                {touched.name && errors.name && (
                  <p className="mt-2 text-sm text-rose-600">{errors.name}</p>
                )}
              </label>

              <label className="block">
                <span className="text-sm font-medium text-slate-700">Email</span>
                <input
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-slate-900"
                  placeholder="you@example.com"
                  required
                />
                {touched.email && errors.email && (
                  <p className="mt-2 text-sm text-rose-600">{errors.email}</p>
                )}
              </label>
            </div>

            <label className="block">
              <span className="text-sm font-medium text-slate-700">Phone</span>
              <input
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                onBlur={handleBlur}
                inputMode="numeric"
                pattern="[0-9]*"
                maxLength={10}
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-slate-900"
                placeholder="9876543210"
                required
              />
              {touched.phone && errors.phone && (
                <p className="mt-2 text-sm text-rose-600">{errors.phone}</p>
              )}
            </label>

            <label className="block">
              <span className="text-sm font-medium text-slate-700">Message</span>
              <textarea
                name="message"
                value={form.message}
                onChange={handleChange}
                onBlur={handleBlur}
                rows={6}
                className="mt-2 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-slate-900"
                placeholder="Tell us how we can help..."
                required
              />
              {touched.message && errors.message && (
                <p className="mt-2 text-sm text-rose-600">{errors.message}</p>
              )}
            </label>

            <button
              type="submit"
              disabled={!isFormValid || isSubmitting}
              className="inline-flex items-center justify-center rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
            >
              {isSubmitting ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </section>

        <aside className="rounded-3xl bg-white p-8 shadow-sm">
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-semibold text-slate-900">Visit us</h2>
              <p className="mt-2 text-slate-600">
                F23-Saraswati Enclave, Bijnor Rd, near SSB Pratham Apartments, Satsang Colony, Lucknow, Uttar Pradesh 226002
              </p>
            </div>

            <div className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-50">
              <iframe
                title="Google Map"
                src="https://www.google.com/maps?q=F23-Saraswati+Enclave,+Bijnor+Rd,+near+SSB+Pratham+Apartments,+Satsang+Colony,+Lucknow,+Uttar+Pradesh+226002&output=embed"
                className="h-[420px] w-full border-0"
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>

            <div className="rounded-3xl bg-slate-100 p-6">
              <p className="text-sm uppercase tracking-[0.24em] text-slate-500">Office hours</p>
              <p className="mt-2 text-slate-700">Mon - Fri: 9:00 AM to 6:00 PM</p>
              <p className="mt-4 text-sm font-semibold text-slate-900">Email</p>
              <p className="text-slate-600">support@ecommerce.com</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
