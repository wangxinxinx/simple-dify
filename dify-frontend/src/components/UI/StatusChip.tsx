import React from 'react';
import { Chip, ChipProps } from '@mui/material';

interface StatusChipProps extends Omit<ChipProps, 'color'> {
  status: 'success' | 'error' | 'warning' | 'info' | 'default';
}

const StatusChip: React.FC<StatusChipProps> = ({ status, ...props }) => {
  const getColor = (status: string): ChipProps['color'] => {
    switch (status) {
      case 'success':
        return 'success';
      case 'error':
        return 'error';
      case 'warning':
        return 'warning';
      case 'info':
        return 'info';
      default:
        return 'default';
    }
  };

  return <Chip color={getColor(status)} {...props} />;
};

export default StatusChip;