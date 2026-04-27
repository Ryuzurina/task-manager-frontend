import { useState, useEffect } from 'react';
import {
    Box, Typography, Paper, TextField,
    Button, Avatar, Alert, CircularProgress, Divider, Chip
} from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import EmailIcon from '@mui/icons-material/Email';
import LockIcon from '@mui/icons-material/Lock';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function ProfilePage() {
    const { user, role, login, token } = useAuth();

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirm, setPasswordConfirm] = useState('');
    const [avatarUrl, setAvatarUrl] = useState('');
    const [photoFile, setPhotoFile] = useState(null);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (user?.id) fetchProfile();
    }, [user]);

    const fetchProfile = async () => {
        try {
            const res = await api.get(`/profile/${user.id}`);
            setName(res.data.name);
            setEmail(res.data.email);
            setAvatarUrl(res.data.avatar_url);
        } catch (err) {
            setError('Failed to load profile.');
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);

        try {
            const formData = new FormData();
            formData.append('name', name);
            formData.append('email', email);
            if (password) {
                formData.append('password', password);
                formData.append('password_confirmation', passwordConfirm);
            }
            if (photoFile) {
                formData.append('profile_photo', photoFile);
            }
            formData.append('_method', 'PATCH');

            const res = await api.post(`/profile/${user.id}`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            setAvatarUrl(res.data.avatar_url);
            setSuccess('Profile updated successfully!');
            setPassword('');
            setPasswordConfirm('');
            setPhotoFile(null);

            login(
                { ...user, name: res.data.name, email: res.data.email, avatar_url: res.data.avatar_url },
                role,
                token
            );

        } catch (err) {
            const errors = err.response?.data?.errors;
            if (errors) {
                setError(Object.values(errors)[0][0]);
            } else {
                setError(err.response?.data?.message || 'Update failed.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <Box sx={{ bgcolor: '#f5f7fa', minHeight: '100vh' }}>
            <Navbar />

            <Box sx={{
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                px: 3,
                py: 6,
                boxSizing: 'border-box',
            }}>
                <Paper
                    elevation={3}
                    sx={{
                        width: '100%',
                        maxWidth: 520,
                        borderRadius: 4,
                        overflow: 'hidden',
                    }}
                >
                    {/* Profile Header */}
                    <Box sx={{
                        backgroundImage: 'linear-gradient(135deg, #2532aa 0%, #0d47a1 100%)',
                        p: 4,
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                    }}>
                        <Avatar
                            src={avatarUrl || ''}
                            sx={{
                                width: 100,
                                height: 100,
                                fontSize: 40,
                                fontWeight: 'bold',
                                border: '4px solid rgba(255,255,255,0.5)',
                                mb: 2,
                            }}
                        >
                            {name?.charAt(0).toUpperCase()}
                        </Avatar>

                        <Typography variant="h6" fontWeight="bold" sx={{ color: '#ffffff' }}>
                            {name}
                        </Typography>

                        <Typography variant="body2" sx={{ color: 'rgba(255,255,255,0.85)' }} mb={1}>
                            {email}
                        </Typography>

                        <Chip
                            label={role?.toUpperCase()}
                            size="small"
                            sx={{
                                bgcolor: role === 'admin' ? '#ff9800' : '#4caf50',
                                color: 'white',
                                fontWeight: 'bold',
                                mt: 1,
                            }}
                        />
                    </Box>

                    {/* Form Body */}
                    <Box sx={{ p: 4 }}>

                        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
                        {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

                        <Box component="form" onSubmit={handleUpdate}>

                            {/* Personal Info */}
                            <Typography variant="subtitle2" fontWeight="bold"
                                color="text.secondary" mb={1} textTransform="uppercase"
                                letterSpacing={1}>
                                Personal Info
                            </Typography>

                            <TextField
                                label="Full Name" fullWidth
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                InputProps={{
                                    startAdornment: <PersonIcon color="action" sx={{ mr: 1 }} />,
                                }}
                                sx={{ mb: 2 }}
                            />
                            <TextField
                                label="Email Address" type="email" fullWidth
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                InputProps={{
                                    startAdornment: <EmailIcon color="action" sx={{ mr: 1 }} />,
                                }}
                                sx={{ mb: 3 }}
                            />

                            <Divider sx={{ mb: 3 }} />

                            {/* Change Password */}
                            <Typography variant="subtitle2" fontWeight="bold"
                                color="text.secondary" mb={1} textTransform="uppercase"
                                letterSpacing={1}>
                                Change Password
                            </Typography>

                            <TextField
                                label="New Password" type="password" fullWidth
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                InputProps={{
                                    startAdornment: <LockIcon color="action" sx={{ mr: 1 }} />,
                                }}
                                sx={{ mb: 2 }}
                            />
                            <TextField
                                label="Confirm Password" type="password" fullWidth
                                value={passwordConfirm}
                                onChange={(e) => setPasswordConfirm(e.target.value)}
                                InputProps={{
                                    startAdornment: <LockIcon color="action" sx={{ mr: 1 }} />,
                                }}
                                sx={{ mb: 3 }}
                            />

                            <Divider sx={{ mb: 3 }} />

                            {/* Profile Photo */}
                            <Typography variant="subtitle2" fontWeight="bold"
                                color="text.secondary" mb={1} textTransform="uppercase"
                                letterSpacing={1}>
                                Profile Photo
                            </Typography>

                            <Button
                                variant="outlined"
                                component="label"
                                fullWidth
                                startIcon={<PhotoCameraIcon />}
                                sx={{ mb: 1, borderRadius: 2 }}
                            >
                                Upload Photo
                                <input
                                    type="file" hidden accept="image/*"
                                    onChange={(e) => setPhotoFile(e.target.files[0])}
                                />
                            </Button>

                            {photoFile && (
                                <Typography variant="body2" color="text.secondary" mb={2}>
                                    Selected: {photoFile.name}
                                </Typography>
                            )}

                            <Button
                                type="submit"
                                variant="contained"
                                fullWidth
                                size="large"
                                disabled={loading}
                                sx={{ mt: 3, borderRadius: 2, py: 1.5 }}
                            >
                                {loading ? <CircularProgress size={24} color="inherit" /> : 'Update Profile'}
                            </Button>
                        </Box>
                    </Box>
                </Paper>
            </Box>
        </Box>
    );
}