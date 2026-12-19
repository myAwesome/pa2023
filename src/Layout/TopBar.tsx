import React from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import {
  Box,
  Button,
  Dialog,
  IconButton,
  Link,
  List,
  ListItemButton,
} from '@mui/material';
import { tokens, panelTitleSx } from '../shared/config/theme';
import { AppKey, isAppEnabled } from '../shared/hooks/useUserApps';
import { APP_LINKS, AppLink, getCurrentApp } from './apps';
import useStatusData from './useStatusData';

type Props = {
  enabledApps: AppKey[];
  onLogout: () => void;
};

const Brand = ({ app }: { app?: AppLink }) => (
  <Link
    component={RouterLink}
    to="/days"
    underline="none"
    sx={{ color: tokens.text, fontWeight: 600, fontSize: 17, flex: 'none' }}
  >
    pa
    <Box component="span" sx={{ color: tokens.accent }}>
      /
    </Box>
    {app?.key ?? 'days'}
  </Link>
);

const TopBar = ({ enabledApps, onLogout }: Props) => {
  const { pathname } = useLocation();
  const [isMenuOpen, setMenuOpen] = React.useState(false);
  const { tasks, overdue, countdowns } = useStatusData();
  const currentApp = getCurrentApp(pathname);
  const apps = APP_LINKS.filter((app) => isAppEnabled(enabledApps, app.key));

  React.useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  const meta: Partial<Record<AppKey, { text: string; urgent?: boolean }>> = {};
  if (tasks.length) meta.projects = { text: `${tasks.length} doing` };
  if (overdue.length) {
    meta['last-time'] = { text: `! ${overdue.length} overdue`, urgent: true };
  }
  if (countdowns.length) {
    meta.countdown = { text: `${countdowns[0].daysLeft}d` };
  }

  return (
    <Box
      component="header"
      sx={{
        position: 'sticky',
        top: 0,
        zIndex: (theme) => theme.zIndex.appBar,
        backgroundColor: tokens.bg,
        borderBottom: `1px solid ${tokens.divider}`,
      }}
    >
      <Box
        sx={{
          maxWidth: 1200,
          mx: 'auto',
          px: { xs: 1, md: 3 },
          pl: { xs: 2 },
          minHeight: { xs: 52, md: 60 },
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: { xs: 0.5, md: '4px 28px' },
        }}
      >
        <Brand app={currentApp} />

        <Box
          component="nav"
          aria-label="Apps"
          sx={{
            display: { xs: 'none', md: 'flex' },
            flexWrap: 'wrap',
            gap: '0 20px',
            fontSize: 14,
          }}
        >
          {apps.map((app, i) => {
            const isCurrent = app.key === currentApp?.key;
            const startsFamily =
              app.group === 'family' && apps[i - 1]?.group === 'personal';
            return (
              <React.Fragment key={app.key}>
                {startsFamily && (
                  <Box
                    aria-hidden
                    sx={{
                      width: '1px',
                      my: 1.25,
                      backgroundColor: tokens.divider,
                    }}
                  />
                )}
                <Link
                  component={RouterLink}
                  to={app.path}
                  underline="none"
                  aria-current={isCurrent ? 'page' : undefined}
                  sx={{
                    py: 1.25,
                    color: isCurrent ? '#FFFFFF' : tokens.textSoft,
                    fontWeight: isCurrent ? 500 : 400,
                    borderBottom: `2px solid ${isCurrent ? tokens.accent : 'transparent'}`,
                    '&:hover': { color: '#FFFFFF' },
                  }}
                >
                  {app.label}
                </Link>
              </React.Fragment>
            );
          })}
        </Box>

        <Box sx={{ flex: 1 }} />

        <Button
          onClick={onLogout}
          color="inherit"
          sx={{
            display: { xs: 'none', md: 'inline-flex' },
            color: tokens.textDim,
          }}
        >
          Log out
        </Button>

        {overdue.length > 0 && (
          <Link
            component={RouterLink}
            to="/last-time"
            underline="none"
            aria-label={`${overdue.length} overdue reminders`}
            sx={{
              display: { xs: 'flex', md: 'none' },
              alignItems: 'center',
              height: 44,
              px: 1,
              color: tokens.accent,
            }}
          >
            !{overdue.length}
          </Link>
        )}
        <IconButton
          aria-label="Open menu"
          onClick={() => setMenuOpen(true)}
          sx={{
            display: { xs: 'inline-flex', md: 'none' },
            width: 44,
            height: 44,
            color: tokens.text,
            fontSize: 15,
            fontFamily: 'inherit',
          }}
        >
          [≡]
        </IconButton>
      </Box>

      <Dialog
        fullScreen
        open={isMenuOpen}
        onClose={() => setMenuOpen(false)}
        aria-label="Apps menu"
        slotProps={{ paper: { sx: { border: 0 } } }}
      >
        <Box
          sx={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}
        >
          <Box
            sx={{
              height: 52,
              pl: 2,
              pr: 1,
              display: 'flex',
              alignItems: 'center',
              borderBottom: `1px solid ${tokens.divider}`,
            }}
          >
            <Brand app={currentApp} />
            <Box sx={{ flex: 1 }} />
            <IconButton
              aria-label="Close menu"
              onClick={() => setMenuOpen(false)}
              sx={{
                width: 44,
                height: 44,
                color: tokens.text,
                fontSize: 15,
                fontFamily: 'inherit',
              }}
            >
              [x]
            </IconButton>
          </Box>

          <Box
            sx={{
              flex: 1,
              p: 2,
              pt: 3.5,
              display: 'flex',
              flexDirection: 'column',
              gap: 3.5,
            }}
          >
            {(['personal', 'family'] as const).map((group) => {
              const groupApps = apps.filter((app) => app.group === group);
              if (!groupApps.length) return null;
              return (
                <Box
                  key={group}
                  component="nav"
                  aria-label={group}
                  sx={{
                    position: 'relative',
                    border: `1px solid ${tokens.borderStrong}`,
                    pt: 1.5,
                    pb: 1,
                  }}
                >
                  <Box component="span" sx={panelTitleSx}>
                    {group}
                  </Box>
                  <List disablePadding>
                    {groupApps.map((app) => {
                      const isCurrent = app.key === currentApp?.key;
                      const appMeta = meta[app.key];
                      return (
                        <ListItemButton
                          key={app.key}
                          component={RouterLink}
                          to={app.path}
                          selected={isCurrent}
                          aria-current={isCurrent ? 'page' : undefined}
                          sx={{ minHeight: 48, px: 2, gap: 1.5, fontSize: 15 }}
                        >
                          <Box component="span" sx={{ flex: 1 }}>
                            {app.label}
                          </Box>
                          {appMeta && (
                            <Box
                              component="span"
                              sx={{
                                fontSize: 12,
                                color: isCurrent
                                  ? 'inherit'
                                  : appMeta.urgent
                                    ? tokens.accent
                                    : tokens.textDim,
                              }}
                            >
                              {appMeta.text}
                            </Box>
                          )}
                        </ListItemButton>
                      );
                    })}
                  </List>
                </Box>
              );
            })}
          </Box>

          <Box
            sx={{ borderTop: `1px solid ${tokens.divider}`, px: 2, py: 1.5 }}
          >
            <Button
              onClick={onLogout}
              color="inherit"
              sx={{ height: 44, color: tokens.textDim }}
            >
              Log out
            </Button>
          </Box>
        </Box>
      </Dialog>
    </Box>
  );
};

export default TopBar;
