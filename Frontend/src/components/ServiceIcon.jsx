import React from 'react';
import {
  Stethoscope,
  HeartPulse,
  Bone,
  Baby,
  Sparkles,
  Eye,
  FlaskConical,
  Pill,
  Activity,
} from 'lucide-react';

const ICON_MAP = {
  Stethoscope,
  HeartPulse,
  Bone,
  Baby,
  Sparkles,
  Eye,
  FlaskConical,
  Pill,
  Activity,
};

export function ServiceIcon({ name, size = 26, strokeWidth = 2 }) {
  const Icon = ICON_MAP[name] || Stethoscope;
  return <Icon size={size} strokeWidth={strokeWidth} />;
}
