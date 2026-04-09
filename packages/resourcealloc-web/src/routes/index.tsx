import { Routes, Route } from 'react-router-dom';
import Dashboard from '../modules/dashboard';
import AllocList from '../modules/allocations/list';
import AllocForm from '../modules/allocations/form';
import Capacity from '../modules/capacity';
import Funding from '../modules/funding';
import ProjectList from '../modules/projects/list';
import ProjectForm from '../modules/projects/form';
import ProjectDetail from '../modules/projects/detail';
import ResourceList from '../modules/resources/list';
import ResourceForm from '../modules/resources/form';
import Rates from '../modules/rates';

const AppRoutes = () => (
  <Routes>
    <Route path="/" element={<Dashboard />} />
    <Route path="/allocations" element={<AllocList />} />
    <Route path="/allocations/new" element={<AllocForm />} />
    <Route path="/allocations/:id/edit" element={<AllocForm />} />
    <Route path="/capacity" element={<Capacity />} />
    <Route path="/funding" element={<Funding />} />
    <Route path="/projects" element={<ProjectList />} />
    <Route path="/projects/new" element={<ProjectForm />} />
    <Route path="/projects/:id" element={<ProjectDetail />} />
    <Route path="/projects/:id/edit" element={<ProjectForm />} />
    <Route path="/resources" element={<ResourceList />} />
    <Route path="/resources/new" element={<ResourceForm />} />
    <Route path="/resources/:id/edit" element={<ResourceForm />} />
    <Route path="/rates" element={<Rates />} />
  </Routes>
);

export default AppRoutes;
