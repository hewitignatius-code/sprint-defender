import Resolver from '@forge/resolver';
import api, { route } from '@forge/api';

const resolver = new Resolver();

async function fetchThreatEnemies(projectKey) {
  const jql = projectKey
    ? `project = "${projectKey}" AND statusCategory != Done ORDER BY priority DESC`
    : `statusCategory != Done ORDER BY priority DESC`;

  const response = await api.asUser().requestJira(
    route`/rest/api/3/search/jql?jql=${jql}&maxResults=12&fields=summary,issuetype,priority,status`
  );

  const data = await response.json();
  const issues = data.issues || [];

  return issues.map((issue) => {
    const typeName = issue.fields?.issuetype?.name || 'Task';
    const priorityName = issue.fields?.priority?.name || 'Medium';
    const isBug = typeName.toLowerCase().includes('bug');
    const isHigh = ['highest', 'high'].includes(priorityName.toLowerCase());

    return {
      id: issue.key,
      summary: issue.fields?.summary || 'Unnamed Issue',
      issueType: typeName,
      priority: priorityName,
      status: issue.fields?.status?.name || 'To Do',
      enemyType: isBug ? 'Bug Swarm' : isHigh ? 'Scope Creep Boss' : 'Backlog Drone',
      hp: isHigh ? 3 : isBug ? 2 : 1,
      points: isHigh ? 300 : isBug ? 200 : 100
    };
  });
}

resolver.define('getEnemies', async ({ context }) => {
  const projectKey = context?.extension?.project?.key;
  try {
    const enemies = await fetchThreatEnemies(projectKey);
    return { enemies };
  } catch (error) {
    console.error('Error fetching Jira issues:', error);
    return { enemies: [], error: error.message };
  }
});

export const handler = resolver.getDefinitions();

export async function getSprintThreats(payload) {
  const projectKey = payload?.projectKey || '';
  try {
    const enemies = await fetchThreatEnemies(projectKey);
    return {
      totalThreats: enemies.length,
      threats: enemies
    };
  } catch (error) {
    return {
      totalThreats: 0,
      threats: [],
      note: 'Could not read Jira issues. Make sure a Jira project exists.'
    };
  }
}
