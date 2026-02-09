import React from 'react';
import { ConfidenceLevel, ReportType } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'outline' | 'destructive' | 'success' | 'warning';
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({ children, variant = 'default', className = '' }) => {
  const baseClasses = "inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium ring-1 ring-inset";
  
  const variants = {
    default: "bg-slate-400/10 text-slate-400 ring-slate-400/20",
    outline: "text-slate-300 ring-slate-500/50",
    destructive: "bg-rose-400/10 text-rose-400 ring-rose-400/20",
    success: "bg-emerald-400/10 text-emerald-400 ring-emerald-400/20",
    warning: "bg-amber-400/10 text-amber-400 ring-amber-400/20",
  };

  return (
    <span className={`${baseClasses} ${variants[variant]} ${className}`}>
      {children}
    </span>
  );
};

export const ConfidenceBadge: React.FC<{ level: ConfidenceLevel }> = ({ level }) => {
  const map = {
    [ConfidenceLevel.LOW]: 'destructive',
    [ConfidenceLevel.MEDIUM]: 'warning',
    [ConfidenceLevel.HIGH]: 'success',
    [ConfidenceLevel.VERIFIED]: 'success', 
  } as const;
  
  return (
    <Badge variant={map[level]}>
      {level}
    </Badge>
  );
};

export const TypeBadge: React.FC<{ type: ReportType }> = ({ type }) => {
  const { t } = useLanguage();
  
  const map = {
    [ReportType.FLASH]: 'destructive',
    [ReportType.SITREP]: 'default',
    [ReportType.DEEP_DIVE]: 'outline',
    [ReportType.PREDICTIVE]: 'warning',
  } as const;

  return (
    <Badge variant={map[type]}>
      {t.reportTypes[type]}
    </Badge>
  );
};