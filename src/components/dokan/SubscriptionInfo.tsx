'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useSubscriptionLimits, PLAN_INFO, LIMIT_LABELS, FEATURE_LABELS } from '@/hooks/useSubscriptionLimits';
import { Crown, Shield, Clock, Phone, Mail, MessageCircle, CheckCircle, X, Package, Users, Truck, Star, CreditCard, UserCheck, Store, BarChart3, Calculator, Zap, AlertTriangle, ExternalLink } from 'lucide-react';

interface SubscriptionInfoProps {
  compact?: boolean;
}

export default function SubscriptionInfo({ compact = false }: SubscriptionInfoProps) {
  const { lang, isBangla } = useLanguage();
  const { subscription, loading, refreshSubscription } = useSubscriptionLimits();

  // Real-time countdown state
  const [now, setNow] = useState(Date.now());
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  // Update countdown every second when close to expiry (<= 3 days)
  useEffect(() => {
    if (!subscription?.expiryDate || subscription.isExpired) return;

    const msRemaining = subscription.expiryDate.getTime() - Date.now();
    if (msRemaining > 3 * 24 * 60 * 60 * 1000) {
      // More than 3 days — just update every minute
      const interval = setInterval(() => setNow(Date.now()), 60_000);
      return () => clearInterval(interval);
    }

    // 3 days or less — real-time countdown
    const interval = setInterval(() => {
      const remaining = Math.max(0, subscription.expiryDate.getTime() - Date.now());
      setCountdown({
        days: Math.floor(remaining / (1000 * 60 * 60 * 24)),
        hours: Math.floor((remaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((remaining % (1000 * 60)) / 1000),
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [subscription?.expiryDate, subscription?.isExpired]);

  // Compute time remaining for countdown
  const computedCountdown = useMemo(() => {
    if (!subscription?.expiryDate) return { days: 0, hours: 0, minutes: 0, seconds: 0 };
    if (subscription.daysRemaining === null) return { days: 0, hours: 0, minutes: 0, seconds: 0 };

    const msRemaining = Math.max(0, subscription.expiryDate.getTime() - now);
    return {
      days: Math.floor(msRemaining / (1000 * 60 * 60 * 24)),
      hours: Math.floor((msRemaining % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
      minutes: Math.floor((msRemaining % (1000 * 60 * 60)) / (1000 * 60)),
      seconds: Math.floor((msRemaining % (1000 * 60)) / 1000),
    };
  }, [subscription?.expiryDate, subscription?.daysRemaining, now]);

  // Status helpers
  const statusInfo = useMemo(() => {
    if (!subscription) return { type: 'loading' as const, label: '', color: '' };

    if (subscription.isExpired) {
      return {
        type: 'expired' as const,
        label: isBangla ? 'মেয়াদোত্তীর্ণ' : 'Expired',
        color: 'text-red-400',
        bg: 'bg-red-500/20 border-red-500/30',
        dot: 'bg-red-500',
        progressColor: 'bg-red-500',
        badgeGradient: 'from-red-500 to-rose-600',
      };
    }

    const days = subscription.daysRemaining ?? 0;
    if (days <= 7) {
      return {
        type: 'expiring' as const,
        label: isBangla ? 'শীঘ্রই মেয়াদ শেষ' : 'Expiring Soon',
        color: 'text-amber-400',
        bg: 'bg-amber-500/20 border-amber-500/30',
        dot: 'bg-amber-500',
        progressColor: 'bg-amber-500',
        badgeGradient: 'from-amber-500 to-orange-500',
      };
    }

    return {
      type: 'active' as const,
      label: isBangla ? 'সক্রিয়' : 'Active',
      color: 'text-emerald-400',
      bg: 'bg-emerald-500/20 border-emerald-500/30',
      dot: 'bg-emerald-500',
      progressColor: 'bg-emerald-500',
      badgeGradient: 'from-emerald-500 to-teal-500',
    };
  }, [subscription, isBangla]);

  // Plan style
  const planStyle = useMemo(() => {
    const plan = subscription?.plan || 'premium';
    switch (plan) {
      case 'basic':
        return {
          gradient: 'from-emerald-600 via-emerald-700 to-teal-700',
          iconGradient: 'from-emerald-400 to-teal-400',
          badge: 'from-emerald-500 to-teal-500',
          shadow: 'shadow-emerald-500/25',
          blob1: 'from-emerald-500/20 to-teal-500/20',
          blob2: 'from-cyan-500/20 to-emerald-500/20',
          blob3: 'from-teal-400/15 to-green-500/15',
          ring: 'ring-emerald-500/30',
          heroBg: 'from-emerald-600 via-teal-700 to-slate-900',
          lightBg: 'from-emerald-50/50 to-teal-50/50',
          lightBorder: 'border-emerald-200/60',
        };
      case 'premium':
        return {
          gradient: 'from-violet-700 via-purple-800 to-indigo-900',
          iconGradient: 'from-violet-400 to-purple-400',
          badge: 'from-violet-500 to-purple-600',
          shadow: 'shadow-violet-500/25',
          blob1: 'from-violet-500/20 to-purple-500/20',
          blob2: 'from-pink-500/15 to-violet-500/20',
          blob3: 'from-indigo-400/15 to-purple-500/15',
          ring: 'ring-violet-500/30',
          heroBg: 'from-violet-700 via-purple-800 to-slate-900',
          lightBg: 'from-violet-50/50 to-purple-50/50',
          lightBorder: 'border-violet-200/60',
        };
      case 'enterprise':
        return {
          gradient: 'from-amber-600 via-orange-700 to-red-800',
          iconGradient: 'from-amber-400 to-orange-400',
          badge: 'from-amber-500 to-orange-500',
          shadow: 'shadow-amber-500/25',
          blob1: 'from-amber-500/20 to-orange-500/20',
          blob2: 'from-orange-400/15 to-red-500/15',
          blob3: 'from-yellow-400/15 to-amber-500/15',
          ring: 'ring-amber-500/30',
          heroBg: 'from-amber-600 via-orange-700 to-slate-900',
          lightBg: 'from-amber-50/50 to-orange-50/50',
          lightBorder: 'border-amber-200/60',
        };
      default:
        return {
          gradient: 'from-slate-700 via-slate-800 to-slate-900',
          iconGradient: 'from-slate-400 to-slate-500',
          badge: 'from-slate-500 to-slate-600',
          shadow: 'shadow-slate-500/25',
          blob1: 'from-slate-500/20 to-slate-400/20',
          blob2: 'from-gray-500/15 to-slate-500/20',
          blob3: 'from-zinc-400/15 to-slate-500/15',
          ring: 'ring-slate-500/30',
          heroBg: 'from-slate-700 via-slate-800 to-slate-900',
          lightBg: 'from-slate-50/50 to-gray-50/50',
          lightBorder: 'border-slate-200/60',
        };
    }
  }, [subscription?.plan]);

  // Progress bar percentage (time elapsed)
  const progressPercent = useMemo(() => {
    if (!subscription?.expiryDate) return 0;
    const now2 = Date.now();
    // Assume a 30-day subscription period for progress calculation
    const subscriptionStart = new Date(subscription.expiryDate);
    subscriptionStart.setDate(subscriptionStart.getDate() - 30);
    const total = subscription.expiryDate.getTime() - subscriptionStart.getTime();
    const elapsed = now2 - subscriptionStart.getTime();
    if (total <= 0) return 100;
    return Math.min(100, Math.max(0, (elapsed / total) * 100));
  }, [subscription?.expiryDate, now]);

  // Feature icon map
  const featureIconMap: Record<string, React.ReactNode> = {
    posSystem: <Store className="w-4 h-4" />,
    salesPurchases: <BarChart3 className="w-4 h-4" />,
    customerManagement: <Users className="w-4 h-4" />,
    supplierManagement: <Truck className="w-4 h-4" />,
    advancedReports: <Calculator className="w-4 h-4" />,
    autoBackup: <Shield className="w-4 h-4" />,
    apiAccess: <Zap className="w-4 h-4" />,
    prioritySupport: <Star className="w-4 h-4" />,
  };

  // Limit icon map
  const limitIconMap: Record<string, React.ReactNode> = {
    maxProducts: <Package className="w-5 h-5" />,
    maxCustomers: <Users className="w-5 h-5" />,
    maxSuppliers: <Truck className="w-5 h-5" />,
    maxAdmins: <Shield className="w-5 h-5" />,
    maxManagers: <UserCheck className="w-5 h-5" />,
    maxStaff: <UserCheck className="w-5 h-5" />,
  };

  // Contact support handler
  const handleContactSupport = () => {
    if (subscription?.contactWhatsapp) {
      const phone = subscription.contactWhatsapp.replace(/[^0-9+]/g, '');
      window.open(`https://wa.me/${phone}`, '_blank');
    } else if (subscription?.contactPhone) {
      window.open(`tel:${subscription.contactPhone}`, '_self');
    } else if (subscription?.contactEmail) {
      window.open(`mailto:${subscription.contactEmail}`, '_self');
    }
  };

  const hasContactInfo = subscription?.contactPhone || subscription?.contactEmail || subscription?.contactWhatsapp;

  if (loading) {
    return (
      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden animate-pulse">
        <div className="bg-gradient-to-br from-slate-100 to-slate-200 p-6 sm:p-8 h-48" />
        <div className="p-6 space-y-4">
          <div className="h-4 bg-slate-100 rounded-lg w-3/4" />
          <div className="h-4 bg-slate-100 rounded-lg w-1/2" />
          <div className="h-32 bg-slate-100 rounded-lg" />
        </div>
      </div>
    );
  }

  if (!subscription) return null;

  const planInfo = PLAN_INFO[subscription.plan] || PLAN_INFO.premium;
  const planName = planInfo.name[lang] || planInfo.name.en;
  const planDesc = planInfo.description[lang] || planInfo.description.en;
  const planPrice = planInfo.price[lang] || planInfo.price.en;
  const daysRemaining = subscription.daysRemaining;
  const showCountdown = daysRemaining !== null && daysRemaining <= 3 && !subscription.isExpired;
  const cd = showCountdown ? countdown : computedCountdown;

  // =========== COMPACT MODE ===========
  if (compact) {
    return (
      <div className={`bg-gradient-to-br ${planStyle.gradient} rounded-2xl p-4 sm:p-5 shadow-lg ${planStyle.shadow} relative overflow-hidden`}>
        {/* Background blobs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className={`absolute -top-10 -right-10 w-32 h-32 bg-gradient-to-br ${planStyle.blob1} rounded-full blur-2xl animate-pulse`} />
          <div className={`absolute -bottom-8 -left-8 w-24 h-24 bg-gradient-to-br ${planStyle.blob2} rounded-full blur-2xl animate-pulse`} style={{ animationDelay: '1s' }} />
        </div>

        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 bg-gradient-to-br ${planStyle.iconGradient} rounded-xl flex items-center justify-center shadow-lg`}>
              <Crown className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-white font-bold text-sm">{planName}</span>
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold text-white bg-gradient-to-r ${statusInfo.badgeGradient}`}>
                  {statusInfo.type === 'active' ? '✦' : statusInfo.type === 'expiring' ? '⚠' : '✕'} {statusInfo.label}
                </span>
              </div>
              <p className="text-white/60 text-xs">{planDesc}</p>
            </div>
          </div>

          <div className="text-right">
            {daysRemaining !== null && !subscription.isExpired ? (
              <div className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-white/50" />
                <span className="text-white/80 text-xs font-medium">
                  {daysRemaining} {isBangla ? 'দিন' : 'day'}{daysRemaining !== 1 ? 's' : ''}
                </span>
              </div>
            ) : subscription.isExpired ? (
              <span className="text-red-300 text-xs font-medium">
                {isBangla ? 'মেয়াদোত্তীর্ণ' : 'Expired'}
              </span>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  // =========== FULL MODE ===========
  return (
    <div className="space-y-4">
      {/* ═══ HERO CARD ═══ */}
      <div className={`bg-gradient-to-br ${planStyle.gradient} rounded-3xl p-6 sm:p-8 shadow-2xl ${planStyle.shadow} relative overflow-hidden`}>
        {/* Animated background blobs */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className={`absolute -top-20 -right-20 w-64 h-64 bg-gradient-to-br ${planStyle.blob1} rounded-full blur-3xl animate-pulse`} />
          <div className={`absolute -bottom-16 -left-16 w-48 h-48 bg-gradient-to-br ${planStyle.blob2} rounded-full blur-3xl animate-pulse`} style={{ animationDelay: '1s' }} />
          <div className={`absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-72 h-72 bg-gradient-to-br ${planStyle.blob3} rounded-full blur-3xl animate-pulse`} style={{ animationDelay: '2s' }} />
        </div>

        {/* Decorative grid pattern */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.03]" style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
          backgroundSize: '24px 24px',
        }} />

        <div className="relative z-10">
          {/* Top row: Plan icon + name + badge */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
            <div className="flex items-center gap-4">
              <div className={`w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-br ${planStyle.iconGradient} rounded-2xl flex items-center justify-center shadow-xl ring-4 ${planStyle.ring}`}>
                <Crown className="w-8 h-8 sm:w-10 sm:h-10 text-white drop-shadow-lg" />
              </div>
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">{planName}</h2>
                  <span className={`px-3 py-1 bg-gradient-to-r ${planStyle.badge} text-white text-xs font-bold rounded-full shadow-lg`}>
                    <Star className="w-3 h-3 inline mr-1" />
                    {planPrice}
                  </span>
                </div>
                <p className="text-white/60 text-sm">{planDesc}</p>
              </div>
            </div>

            {/* Status badge */}
            <div className={`flex items-center gap-2 px-4 py-2 rounded-full border ${statusInfo.bg} backdrop-blur-sm`}>
              <div className={`w-2 h-2 rounded-full ${statusInfo.dot} animate-pulse`} />
              <span className={`text-sm font-semibold ${statusInfo.color}`}>
                {statusInfo.type === 'active' ? '✦' : statusInfo.type === 'expiring' ? '⚠' : '✕'} {statusInfo.label}
              </span>
            </div>
          </div>

          {/* Countdown Timer */}
          {subscription.expiryDate && (
            <div className="space-y-3">
              {/* Date display */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-white/70 text-sm">
                  <Clock className="w-4 h-4" />
                  <span>{isBangla ? 'মেয়াদ:' : 'Expires:'}</span>
                  <span className="text-white font-semibold">
                    {subscription.expiryDate.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </span>
                </div>

                {daysRemaining !== null && !subscription.isExpired && (
                  <div className="flex items-center gap-1.5 text-white/60 text-sm">
                    <span>{isBangla ? 'বাকি' : 'Remaining'}:</span>
                    <span className="text-white font-bold text-lg">{daysRemaining}</span>
                    <span>{isBangla ? 'দিন' : 'days'}</span>
                  </div>
                )}
              </div>

              {/* Real-time countdown when <= 3 days */}
              {showCountdown && (
                <div className="flex items-center justify-center gap-2 py-3">
                  {[
                    { value: cd.days, label: isBangla ? 'দিন' : 'D' },
                    { value: cd.hours, label: isBangla ? 'ঘন্টা' : 'H' },
                    { value: cd.minutes, label: isBangla ? 'মিনিট' : 'M' },
                    { value: cd.seconds, label: isBangla ? 'সেকেন্ড' : 'S' },
                  ].map((unit, i) => (
                    <React.Fragment key={unit.label}>
                      {i > 0 && <span className="text-white/30 text-xl font-bold">:</span>}
                      <div className="bg-white/10 backdrop-blur-sm rounded-xl px-3 py-2 min-w-[48px] text-center border border-white/10">
                        <div className="text-white font-black text-xl tabular-nums">
                          {String(unit.value).padStart(2, '0')}
                        </div>
                        <div className="text-white/40 text-[10px] font-medium uppercase tracking-wider">{unit.label}</div>
                      </div>
                    </React.Fragment>
                  ))}
                </div>
              )}

              {/* Progress bar */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-white/40">
                  <span>{isBangla ? 'সাবস্ক্রিপশন শুরু' : 'Start'}</span>
                  <span>{isBangla ? 'মেয়াদ শেষ' : 'Expiry'}</span>
                </div>
                <div className="h-2.5 bg-white/10 rounded-full overflow-hidden backdrop-blur-sm">
                  <div
                    className={`h-full rounded-full transition-all duration-1000 ease-out ${statusInfo.progressColor} ${
                      subscription.isExpired ? '' : 'relative'
                    }`}
                    style={{ width: `${progressPercent}%` }}
                  >
                    {!subscription.isExpired && (
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-[shimmer_2s_infinite]" />
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ═══ PLAN LIMITS GRID ═══ */}
      {subscription.featureLimits && (
        <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
          <div className={`p-4 sm:p-5 border-b border-slate-100 bg-gradient-to-r ${planStyle.lightBg}`}>
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Package className="w-5 h-5 text-slate-600" />
              {isBangla ? 'প্ল্যান লিমিট' : 'Plan Limits'}
            </h3>
            <p className="text-slate-500 text-xs mt-0.5">
              {isBangla ? 'আপনার প্ল্যানের অনুমোদিত সীমা' : 'Allowed limits for your plan'}
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {(['maxProducts', 'maxCustomers', 'maxSuppliers', 'maxAdmins', 'maxManagers', 'maxStaff'] as const).map((key) => {
                const value = (subscription.featureLimits as Record<string, number | boolean>)[key] as number;
                const isUnlimited = value === -1;
                const labelInfo = LIMIT_LABELS[key];
                const label = labelInfo ? (labelInfo[lang] || labelInfo.en) : key;

                return (
                  <div
                    key={key}
                    className={`relative group p-3 sm:p-4 rounded-xl border transition-all duration-300 hover:shadow-md hover:scale-[1.02] ${
                      isUnlimited
                        ? `bg-gradient-to-br from-emerald-50 to-teal-50 border-emerald-200/60 hover:border-emerald-300`
                        : 'bg-gradient-to-br from-slate-50 to-white border-slate-100 hover:border-slate-200'
                    }`}
                  >
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center mb-2 ${
                      isUnlimited
                        ? 'bg-gradient-to-br from-emerald-100 to-teal-100'
                        : 'bg-gradient-to-br from-slate-100 to-slate-200'
                    }`}>
                      {limitIconMap[key] || <Package className="w-5 h-5 text-slate-500" />}
                    </div>
                    <div className={`text-xl font-black ${
                      isUnlimited ? 'text-emerald-600' : 'text-slate-800'
                    }`}>
                      {isUnlimited
                        ? <span className="flex items-center gap-1">
                            <Zap className="w-4 h-4" />
                            <span className="text-sm font-bold">{isBangla ? 'আনলিমিটেড' : 'Unlimited'}</span>
                          </span>
                        : value.toLocaleString()
                      }
                    </div>
                    <div className="text-xs text-slate-500 font-medium mt-0.5">{label}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ═══ FEATURE ACCESS BADGES ═══ */}
      {subscription.featureLimits && (
        <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
          <div className={`p-4 sm:p-5 border-b border-slate-100 bg-gradient-to-r ${planStyle.lightBg}`}>
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Zap className="w-5 h-5 text-slate-600" />
              {isBangla ? 'ফিচার অ্যাক্সেস' : 'Feature Access'}
            </h3>
            <p className="text-slate-500 text-xs mt-0.5">
              {isBangla ? 'আপনার প্ল্যানে অন্তর্ভুক্ত ফিচার' : 'Features included in your plan'}
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {Object.keys(FEATURE_LABELS).map((feature) => {
                const value = (subscription.featureLimits as Record<string, number | boolean>)[feature] as boolean;
                const labelInfo = FEATURE_LABELS[feature];
                const label = labelInfo ? (labelInfo[lang] || labelInfo.en) : feature;
                const isEnabled = value === true;

                return (
                  <div
                    key={feature}
                    className={`flex items-center gap-3 p-3 rounded-xl transition-all duration-200 ${
                      isEnabled
                        ? 'bg-gradient-to-r from-emerald-50 to-green-50 border border-emerald-100 hover:border-emerald-200'
                        : 'bg-gradient-to-r from-slate-50 to-gray-50 border border-slate-100 opacity-60'
                    }`}
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      isEnabled
                        ? 'bg-gradient-to-br from-emerald-500 to-teal-500 shadow-md shadow-emerald-500/20'
                        : 'bg-slate-200'
                    }`}>
                      {isEnabled
                        ? <CheckCircle className="w-4.5 h-4.5 text-white" />
                        : <X className="w-4 h-4 text-slate-400" />
                      }
                    </div>
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                      <span className={`${isEnabled ? 'text-slate-700' : 'text-slate-400'} text-sm font-medium`}>
                        {label}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ═══ CONTACT INFO SECTION ═══ */}
      {hasContactInfo && (
        <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
          <div className={`p-4 sm:p-5 border-b border-slate-100 bg-gradient-to-r ${planStyle.lightBg}`}>
            <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <Phone className="w-5 h-5 text-slate-600" />
              {isBangla ? 'যোগাযোগ তথ্য' : 'Contact Information'}
            </h3>
            <p className="text-slate-500 text-xs mt-0.5">
              {isBangla ? 'সাপোর্টের জন্য যোগাযোগ করুন' : 'Reach out for support'}
            </p>
          </div>
          <div className="p-4 sm:p-5">
            <div className="space-y-2.5">
              {subscription.contactPhone && (
                <a
                  href={`tel:${subscription.contactPhone}`}
                  className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-slate-50 to-white border border-slate-100 hover:border-blue-200 hover:from-blue-50/50 transition-all group"
                >
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-100 to-cyan-100 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Phone className="w-5 h-5 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-slate-400 font-medium">{isBangla ? 'ফোন' : 'Phone'}</div>
                    <div className="text-sm font-semibold text-slate-800 truncate">{subscription.contactPhone}</div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-300 group-hover:text-blue-500 transition-colors" />
                </a>
              )}

              {subscription.contactEmail && (
                <a
                  href={`mailto:${subscription.contactEmail}`}
                  className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-slate-50 to-white border border-slate-100 hover:border-violet-200 hover:from-violet-50/50 transition-all group"
                >
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-100 to-purple-100 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Mail className="w-5 h-5 text-violet-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-slate-400 font-medium">{isBangla ? 'ইমেইল' : 'Email'}</div>
                    <div className="text-sm font-semibold text-slate-800 truncate">{subscription.contactEmail}</div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-300 group-hover:text-violet-500 transition-colors" />
                </a>
              )}

              {subscription.contactWhatsapp && (
                <a
                  href={`https://wa.me/${subscription.contactWhatsapp.replace(/[^0-9+]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r from-slate-50 to-white border border-slate-100 hover:border-green-200 hover:from-green-50/50 transition-all group"
                >
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-100 to-emerald-100 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <MessageCircle className="w-5 h-5 text-green-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs text-slate-400 font-medium">WhatsApp</div>
                    <div className="text-sm font-semibold text-slate-800 truncate">{subscription.contactWhatsapp}</div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-slate-300 group-hover:text-green-500 transition-colors" />
                </a>
              )}
            </div>

            {/* Contact Support CTA Button */}
            <button
              onClick={handleContactSupport}
              className={`w-full mt-4 py-3 bg-gradient-to-r ${planStyle.badge} text-white font-bold rounded-xl hover:shadow-lg ${planStyle.shadow} transition-all active:scale-[0.98] flex items-center justify-center gap-2 text-sm`}
            >
              <MessageCircle className="w-4.5 h-4.5" />
              {isBangla ? 'সাপোর্টে যোগাযোগ করুন' : 'Contact Support'}
              <ExternalLink className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
