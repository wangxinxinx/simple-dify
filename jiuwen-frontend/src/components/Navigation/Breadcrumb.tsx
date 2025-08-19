import React from 'react';
import { Box, Typography, Link, Breadcrumbs } from '@mui/material';
import { NavigateNext as NavigateNextIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

interface BreadcrumbItem {
  label: string;
  path?: string;
  onClick?: () => void;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

const Breadcrumb: React.FC<BreadcrumbProps> = ({ items }) => {
  const navigate = useNavigate();

  const handleItemClick = (item: BreadcrumbItem) => {
    if (item.onClick) {
      item.onClick();
    } else if (item.path) {
      navigate(item.path);
    }
  };

  return (
    <Box sx={{ mb: 3 }}>
      <Breadcrumbs
        separator={<NavigateNextIcon fontSize="small" />}
        aria-label="breadcrumb"
        sx={{
          '& .MuiBreadcrumbs-separator': {
            color: '#64748b',
          },
        }}
      >
        {items.map((item, index) => {
          const isLast = index === items.length - 1;
          
          if (isLast) {
            return (
              <Typography
                key={index}
                color="text.primary"
                sx={{
                  fontWeight: 600,
                  fontSize: '1rem',
                  color: '#1e293b',
                }}
              >
                {item.label}
              </Typography>
            );
          }

          return (
            <Link
              key={index}
              component="button"
              variant="body1"
              onClick={() => handleItemClick(item)}
              sx={{
                color: '#64748b',
                textDecoration: 'none',
                cursor: 'pointer',
                fontSize: '1rem',
                fontWeight: 500,
                border: 'none',
                background: 'none',
                padding: 0,
                '&:hover': {
                  color: '#1e293b',
                  textDecoration: 'underline',
                },
                '&:focus': {
                  outline: 'none',
                  textDecoration: 'underline',
                },
              }}
            >
              {item.label}
            </Link>
          );
        })}
      </Breadcrumbs>
    </Box>
  );
};

export default Breadcrumb;
