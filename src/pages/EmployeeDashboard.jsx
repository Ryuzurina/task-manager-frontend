import { useState, useEffect } from 'react';
import {
    Box, Typography, Card, CardContent,
    Chip, Button, Alert, Paper, Divider
} from '@mui/material';
import AssignmentIcon from '@mui/icons-material/Assignment';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import api from '../api/axios';

export default function EmployeeDashboard() {
    const { user } = useAuth();
    const [tasks, setTasks] = useState([]);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    useEffect(() => {
        if (user?.id) fetchMyTasks();
    }, [user]);

    const fetchMyTasks = async () => {
        try {
            const res = await api.get(`/my-tasks/${user.id}`);
            setTasks(res.data);
        } catch (err) {
            setError('Failed to load tasks.');
        }
    };

    const updateStatus = async (taskId, newStatus) => {
        setError('');
        setSuccess('');
        try {
            await api.patch(`/tasks/${taskId}/status`, { status: newStatus });
            setSuccess('Status updated successfully!');
            fetchMyTasks();
        } catch (err) {
            setError('Failed to update status.');
        }
    };

    const statusColor = (status) => {
        if (status === 'completed') return 'success';
        if (status === 'in_progress') return 'warning';
        return 'default';
    };

    const statusLabel = (status) => {
        if (status === 'in_progress') return 'In Progress';
        if (status === 'completed') return 'Completed';
        return 'Pending';
    };

    const totalTasks = tasks.length;
    const pendingTasks = tasks.filter(t => t.status === 'pending').length;
    const inProgressTasks = tasks.filter(t => t.status === 'in_progress').length;
    const completedTasks = tasks.filter(t => t.status === 'completed').length;

    return (
        <Box sx={{ bgcolor: '#f5f7fa', minHeight: '100vh' }}>
            <Navbar />

            <Box sx={{
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                px: 3,
                py: 4,
                boxSizing: 'border-box',
            }}>
                <Box sx={{ width: '100%', maxWidth: 900 }}>

                    {/* Page Title */}
                    <Typography variant="h4" fontWeight="bold" mb={1}>
                        My Work
                    </Typography>
                    <Typography variant="body2" color="text.secondary" mb={4}>
                        Track and update your assigned tasks
                    </Typography>

                    {/* Stats Row — using flexbox instead of Grid to avoid negative margin issue */}
                    <Box sx={{
                        display: 'flex',
                        gap: 2,
                        mt: 4,
                        mb: 4,
                        flexWrap: 'wrap',
                        justifyContent: 'center',
                    }}>
                        {[
                            { label: 'Total Tasks', value: totalTasks, color: '#1976d2' },
                            { label: 'Pending', value: pendingTasks, color: '#9e9e9e' },
                            { label: 'In Progress', value: inProgressTasks, color: '#ff9800' },
                            { label: 'Completed', value: completedTasks, color: '#4caf50' },
                        ].map((stat) => (
                            <Paper
                                key={stat.label}
                                elevation={2}
                                sx={{
                                    p: 2,
                                    textAlign: 'center',
                                    borderTop: `4px solid ${stat.color}`,
                                    borderRadius: 2,
                                    flex: '1 1 150px',
                                    maxWidth: 200,
                                }}
                            >
                                <Typography variant="h4" fontWeight="bold" color={stat.color}>
                                    {stat.value}
                                </Typography>
                                <Typography variant="body2" color="text.secondary">
                                    {stat.label}
                                </Typography>
                            </Paper>
                        ))}
                    </Box>

                    {/* Alerts */}
                    {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
                    {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

                    {/* Task Header */}
                    <Box display="flex" alignItems="center" gap={1} mb={2}>
                        <AssignmentIcon color="primary" />
                        <Typography variant="h6" fontWeight="bold">
                            Assigned Tasks ({totalTasks})
                        </Typography>
                    </Box>

                    {/* Empty State */}
                    {tasks.length === 0 && (
                        <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 3 }}>
                            <Typography color="text.secondary">
                                No tasks assigned to you yet.
                            </Typography>
                        </Paper>
                    )}

                    {/* Task Cards */}
                    {tasks.map((task) => (
                        <Card
                            key={task.id}
                            elevation={2}
                            sx={{
                                mb: 2,
                                borderRadius: 3,
                                borderLeft: `4px solid ${task.status === 'completed' ? '#4caf50' :
                                    task.status === 'in_progress' ? '#ff9800' : '#9e9e9e'
                                    }`,
                            }}
                        >
                            <CardContent>
                                <Box display="flex" justifyContent="space-between" alignItems="center" mb={1}>
                                    <Typography variant="h6" fontWeight="bold">
                                        {task.title}
                                    </Typography>
                                    <Chip
                                        label={statusLabel(task.status)}
                                        color={statusColor(task.status)}
                                        size="small"
                                    />
                                </Box>

                                <Typography color="text.secondary" variant="body2" mb={2}>
                                    {task.description}
                                </Typography>

                                <Divider sx={{ mb: 2 }} />

                                <Box display="flex" gap={1}>
                                    {task.status === 'pending' && (
                                        <Button
                                            variant="contained"
                                            color="warning"
                                            size="small"
                                            startIcon={<PlayArrowIcon />}
                                            onClick={() => updateStatus(task.id, 'in_progress')}
                                            sx={{ borderRadius: 2 }}
                                        >
                                            Start
                                        </Button>
                                    )}
                                    {task.status === 'in_progress' && (
                                        <Button
                                            variant="contained"
                                            color="success"
                                            size="small"
                                            startIcon={<CheckCircleIcon />}
                                            onClick={() => updateStatus(task.id, 'completed')}
                                            sx={{ borderRadius: 2 }}
                                        >
                                            Complete
                                        </Button>
                                    )}
                                    {task.status === 'completed' && (
                                        <Chip
                                            label="Done"
                                            color="success"
                                            icon={<CheckCircleIcon />}
                                        />
                                    )}
                                </Box>
                            </CardContent>
                        </Card>
                    ))}

                </Box>
            </Box>
        </Box>
    );
}