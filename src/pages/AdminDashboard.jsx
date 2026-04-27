import { useState, useEffect } from 'react';
import {
    Box, Typography, Button, TextField,
    MenuItem, Select, InputLabel, FormControl,
    Card, CardContent, Chip, Alert, CircularProgress,
    Grid, Divider, Paper
} from '@mui/material';
import AddTaskIcon from '@mui/icons-material/AddTask';
import AssignmentIcon from '@mui/icons-material/Assignment';
import PeopleIcon from '@mui/icons-material/People';
import Navbar from '../components/Navbar';
import api from '../api/axios';

export default function AdminDashboard() {
    const [tasks, setTasks] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [title, setTitle] = useState('');
    const [description, setDesc] = useState('');
    const [userIds, setUserIds] = useState([]);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchTasks();
        fetchEmployees();
    }, []);

    const fetchTasks = async () => {
        try {
            const res = await api.get('/tasks');
            setTasks(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchEmployees = async () => {
        try {
            const res = await api.get('/users');
            setEmployees(res.data);
        } catch (err) {
            console.error(err);
        }
    };

    const handleCreateTask = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setLoading(true);
        try {
            await api.post('/tasks', {
                title,
                description,
                user_ids: userIds,
            });
            setTitle('');
            setDesc('');
            setUserIds([]);
            setSuccess('Task created successfully!');
            fetchTasks();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create task.');
        } finally {
            setLoading(false);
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
                <Box sx={{ width: '100%', maxWidth: 1100 }}>

                    {/* Page Title */}
                    <Typography variant="h4" fontWeight="bold" mb={1}>
                        Admin Dashboard
                    </Typography>
                    <Typography variant="body2" color="text.secondary" mb={4}>
                        Manage tasks and assign them to employees
                    </Typography>


                    {/* Stats Row — flexbox to avoid Grid negative margin issue */}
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

                    {/* Main Content */}
                    <Grid container spacing={3}>

                        {/* Create Task Form */}
                        <Grid item xs={12} md={4}>
                            <Card elevation={2} sx={{ borderRadius: 3 }}>
                                <CardContent>
                                    <Box display="flex" alignItems="center" gap={1} mb={2}>
                                        <AddTaskIcon color="primary" />
                                        <Typography variant="h6" fontWeight="bold">
                                            Create New Task
                                        </Typography>
                                    </Box>

                                    <Divider sx={{ mb: 2 }} />

                                    {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
                                    {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

                                    <Box component="form" onSubmit={handleCreateTask}>
                                        <TextField
                                            label="Title" fullWidth required
                                            value={title}
                                            onChange={(e) => setTitle(e.target.value)}
                                            sx={{ mb: 2 }}
                                        />
                                        <TextField
                                            label="Description" fullWidth required
                                            multiline rows={3}
                                            value={description}
                                            onChange={(e) => setDesc(e.target.value)}
                                            sx={{ mb: 2 }}
                                        />
                                        <FormControl fullWidth sx={{ mb: 3 }}>
                                            <InputLabel>Assign Employees</InputLabel>
                                            <Select
                                                multiple
                                                value={userIds}
                                                onChange={(e) => setUserIds(e.target.value)}
                                                label="Assign Employees"
                                            >
                                                {employees.map((emp) => (
                                                    <MenuItem key={emp.id} value={emp.id}>
                                                        <PeopleIcon fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} />
                                                        {emp.name}
                                                    </MenuItem>
                                                ))}
                                            </Select>
                                        </FormControl>
                                        <Button
                                            type="submit"
                                            variant="contained"
                                            fullWidth
                                            size="large"
                                            disabled={loading}
                                            sx={{ borderRadius: 2 }}
                                        >
                                            {loading ? <CircularProgress size={24} color="inherit" /> : 'Create Task'}
                                        </Button>
                                    </Box>
                                </CardContent>
                            </Card>
                        </Grid>

                        {/* Task List */}
                        <Grid item xs={12} md={8}>
                            <Box display="flex" alignItems="center" gap={1} mb={2}>
                                <AssignmentIcon color="primary" />
                                <Typography variant="h6" fontWeight="bold">
                                    All Tasks ({totalTasks})
                                </Typography>
                            </Box>

                            {tasks.length === 0 && (
                                <Paper sx={{ p: 4, textAlign: 'center', borderRadius: 3 }}>
                                    <Typography color="text.secondary">
                                        No tasks yet. Create your first task.
                                    </Typography>
                                </Paper>
                            )}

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
                                        <Typography color="text.secondary" variant="body2" mb={1}>
                                            {task.description}
                                        </Typography>
                                        <Divider sx={{ my: 1 }} />
                                        <Box display="flex" alignItems="center" gap={1}>
                                            <PeopleIcon fontSize="small" color="action" />
                                            <Typography variant="body2" color="text.secondary">
                                                {task.users?.map((u) => u.name).join(', ') || 'Unassigned'}
                                            </Typography>
                                        </Box>
                                    </CardContent>
                                </Card>
                            ))}
                        </Grid>

                    </Grid>
                </Box>
            </Box>
        </Box>
    );
}