const userRole = (user) => user.roleCode || user.role_code || user.role?.code || user.role || '';
const userName = (user) => user.fullName || user.full_name || user.username || '';
const userActive = (user) => {
  const active = user.isActive ?? user.is_active;
  return active === undefined || active === null || active === true || active === 1 || active === '1' || active === 'true';
};

export function getActiveSpecialists(users) {
  return (users || []).filter((user) => userActive(user) && String(userRole(user)).toUpperCase() === 'CHUYEN_VIEN');
}

export function getProjectLeaderUserId(project) {
  return project.projectLeaderUserId
    ?? project.project_leader_user_id
    ?? project.projectLeader?.id
    ?? project.project_leader?.id
    ?? '';
}

export function resolveProjectLeaderUserId(project, users) {
  const leaderId = getProjectLeaderUserId(project);
  if (leaderId !== '') return leaderId;
  const legacyName = project.projectLeaderName || project.project_leader_name;
  const matchingUser = (users || []).find((user) => userName(user).trim() === String(legacyName || '').trim());
  return matchingUser?.id ?? '';
}

export function getProjectLeaderName(project, users) {
  const leaderId = getProjectLeaderUserId(project);
  const leader = (users || []).find((user) => String(user.id) === String(leaderId));
  if (leader) return userName(leader);
  const relatedLeader = project.projectLeader || project.project_leader;
  if (relatedLeader) return userName(relatedLeader) || '—';
  const legacyName = project.projectLeaderName || project.project_leader_name;
  const legacyLeader = (users || []).find((user) => userName(user).trim() === String(legacyName || '').trim());
  return legacyLeader ? userName(legacyLeader) : legacyName || '—';
}
