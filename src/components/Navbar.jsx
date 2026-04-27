import {
    AppBar, Toolbar, Typography, Button,
    Avatar, Box, Chip, Divider, Tooltip
} from '@mui/material';
import LogoutIcon from '@mui/icons-material/Logout';
import PersonIcon from '@mui/icons-material/Person';
import DashboardIcon from '@mui/icons-material/Dashboard';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function Navbar() {
    const { user, role, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await api.post('/logout');
        } catch (err) {
            console.error(err);
        } finally {
            logout();
            navigate('/login');
        }
    };

    return (
        <AppBar
            position="static"
            sx={{
                backgroundImage: 'linear-gradient(135deg, #2532aa 0%, #0d47a1 100%)',
                boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
            }}
        >
            <Toolbar sx={{ gap: 1 }}>

                {/* Logo + Title — shows "Task Manager" on large, "TM" on small */}
                <DashboardIcon sx={{ mr: 1 }} />
                <Typography
                    variant="h6"
                    fontWeight="bold"
                    sx={{ flexGrow: 1, letterSpacing: 1 }}
                >
                    {/* Full title on medium+ screens */}
                    <Box component="span" sx={{ display: { xs: 'none', sm: 'inline' } }}>
                        Task Manager
                    </Box>
                    {/* Short title on small screens */}
                    <Box component="span" sx={{ display: { xs: 'inline', sm: 'none' } }}>
                        TM
                    </Box>
                </Typography>

                {/* Role Chip */}
                <Chip
                    label={role?.toUpperCase()}
                    size="small"
                    sx={{
                        bgcolor: role === 'admin' ? '#ff9800' : '#4caf50',
                        color: 'white',
                        fontWeight: 'bold',
                        fontSize: 11,
                        mr: 1,
                    }}
                />

                {/* Avatar + Name — name hidden on small screens */}
                <Avatar
                    src={user?.avatar_url || ''}
                    sx={{
                        width: 32,
                        height: 32,
                        bgcolor: 'rgba(255,255,255,0.3)',
                        fontSize: 14,
                        fontWeight: 'bold',
                        mr: 1,
                    }}
                >
                    {user?.name?.charAt(0).toUpperCase()}
                </Avatar>

                <Typography
                    variant="body2"
                    sx={{ mr: 2, display: { xs: 'none', sm: 'none', md: 'block' } }}
                >
                    {user?.name}
                </Typography>

                <Divider
                    orientation="vertical"
                    flexItem
                    sx={{ bgcolor: 'rgba(255,255,255,0.3)', mr: 1 }}
                />

                {/* Dashboard Button — text hidden on small screens */}
                <Tooltip title="Dashboard">
                    <Button
                        color="inherit"
                        onClick={() => navigate(role === 'admin' ? '/admin' : '/employee')}
                        sx={{
                            textTransform: 'none',
                            minWidth: 'auto',
                            '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' }
                        }}
                    >
                        <DashboardIcon />
                        <Box component="span" sx={{ display: { xs: 'none', md: 'inline' }, ml: 0.5 }}>
                            Dashboard
                        </Box>
                    </Button>
                </Tooltip>

                {/* Profile Button — text hidden on small screens */}
                <Tooltip title="Profile">
                    <Button
                        color="inherit"
                        onClick={() => navigate('/profile')}
                        sx={{
                            textTransform: 'none',
                            minWidth: 'auto',
                            '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' }
                        }}
                    >
                        <PersonIcon />
                        <Box component="span" sx={{ display: { xs: 'none', md: 'inline' }, ml: 0.5 }}>
                            Profile
                        </Box>
                    </Button>
                </Tooltip>

                {/* Logout Button — text hidden on small screens */}
                <Tooltip title="Logout">
                    <Button
                        color="inherit"
                        onClick={handleLogout}
                        sx={{
                            textTransform: 'none',
                            minWidth: 'auto',
                            '&:hover': { bgcolor: 'rgba(255,255,255,0.1)' }
                        }}
                    >
                        <LogoutIcon />
                        <Box component="span" sx={{ display: { xs: 'none', md: 'inline' }, ml: 0.5 }}>
                            Logout
                        </Box>
                    </Button>
                </Tooltip>

            </Toolbar>
        </AppBar>
    );
}