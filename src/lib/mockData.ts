export interface WorkflowNode {
  id: string;
  name: string;
  type: string;
  status: 'pending' | 'running' | 'success' | 'failed';
  description: string;
  iconType: 'trigger' | 'intel' | 'network' | 'notification' | 'condition' | 'action';
  outputData?: any;
}

export interface WorkflowConnection {
  from: string;
  to: string;
}

export interface Workflow {
  id: string;
  name: string;
  description: string;
  active: boolean;
  triggerType: 'webhook' | 'schedule' | 'manual' | 'siem';
  triggerEndpoint?: string;
  nodes: WorkflowNode[];
  connections: WorkflowConnection[];
  createdAt: string;
  lastRun?: string;
  successRate: number; // percentage
}

export interface ExecutionLog {
  timestamp: string;
  nodeId: string;
  nodeName: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
}

export interface Execution {
  id: string;
  workflowId: string;
  workflowName: string;
  status: 'running' | 'success' | 'failed';
  startedAt: string;
  finishedAt?: string;
  durationMs?: number;
  triggerSource: string;
  currentNodeId?: string;
  currentNodeName?: string;
  logs: ExecutionLog[];
  inputPayload?: any;
  outputPayload?: any;
}

export const initialWorkflows: Workflow[] = [
  {
    id: "wf-phishing-investigation",
    name: "Phishing Alert Auto-Triage & Containment",
    description: "Parses email reports, queries threat intelligence platforms, and isolates targets or blocks hostile sender IPs if maliciousness is confirmed.",
    active: true,
    triggerType: "webhook",
    triggerEndpoint: "/v1/webhooks/phishing-report",
    createdAt: "2026-05-10T10:00:00Z",
    lastRun: "2026-05-21T13:45:00Z",
    successRate: 98,
    nodes: [
      { id: "node-1", name: "User Phishing Report", type: "Webhook", status: "success", description: "Webhook trigger listening for forwarded emails from staff reporting phishing.", iconType: "trigger" },
      { id: "node-2", name: "Extract Artifacts", type: "Parser", status: "success", description: "Regex parsing of links, attachments, headers, and sender IPs.", iconType: "action" },
      { id: "node-3", name: "VirusTotal Scan", type: "ThreatIntel", status: "success", description: "Checks attachment hashes and URL domains against VT databases.", iconType: "intel" },
      { id: "node-4", name: "IP Reputation Lookup", type: "ThreatIntel", status: "success", description: "Queries AbuseIPDB and AlienVault for sender IP history.", iconType: "intel" },
      { id: "node-5", name: "Assess Threat Score", type: "Decision", status: "success", description: "Conditional logic: checks if risk score > 75 based on threats detected.", iconType: "condition" },
      { id: "node-6", name: "Notify Security Channel", type: "Slack", status: "success", description: "Sends detailed threat intel brief to #soc-alerts channel.", iconType: "notification" },
      { id: "node-7", name: "Auto-Block Sender IP", type: "PaloAltoFirewall", status: "success", description: "Dynamically appends IP address to block policies in perimeter firewall.", iconType: "network" },
      { id: "node-8", name: "Retract Email from Inbox", type: "MSGraphAPI", status: "success", description: "Searches all corporate mailboxes and deletes copies of matching phishing email.", iconType: "action" }
    ],
    connections: [
      { from: "node-1", to: "node-2" },
      { from: "node-2", to: "node-3" },
      { from: "node-2", to: "node-4" },
      { from: "node-3", to: "node-5" },
      { from: "node-4", to: "node-5" },
      { from: "node-5", to: "node-6" },
      { from: "node-5", to: "node-7" },
      { from: "node-5", to: "node-8" }
    ]
  },
  {
    id: "wf-ransomware-containment",
    name: "Ransomware EDR Host Isolation",
    description: "Triggers on detection of high-risk ransomware activity (e.g. volume shadow copy deletion) from EDR alerts. Requests approval and isolates host.",
    active: true,
    triggerType: "siem",
    triggerEndpoint: "/v1/webhooks/edr-detection",
    createdAt: "2026-05-12T14:30:00Z",
    lastRun: "2026-05-20T08:12:00Z",
    successRate: 100,
    nodes: [
      { id: "rc-1", name: "Crowdstrike Alert", type: "Webhook", status: "success", description: "Triggers when a sensor reports ransomware behavior or malware execution.", iconType: "trigger" },
      { id: "rc-2", name: "Gather Host Details", type: "CrowdstrikeEDR", status: "success", description: "Queries API for host network interface, domain controller status, and logged-in user.", iconType: "action" },
      { id: "rc-3", name: "Check critical Asset", type: "ActiveDirectory", status: "success", description: "Verifies if the host belongs to critical security groups or production servers.", iconType: "condition" },
      { id: "rc-4", name: "Request SOC Approval", type: "SlackInteractive", status: "success", description: "Sends interactive Slack buttons requesting immediate authorization to isolate host.", iconType: "notification" },
      { id: "rc-5", name: "Network Isolate Host", type: "CrowdstrikeEDR", status: "success", description: "Executes host isolation command in EDR, keeping only connection to EDR agent.", iconType: "network" },
      { id: "rc-6", name: "Revoke Active Sessions", type: "OktaAPI", status: "success", description: "Kills active session cookies and tokens in Okta and Azure AD for the user.", iconType: "action" },
      { id: "rc-7", name: "Jira Incident Creation", type: "Jira", status: "success", description: "Spins up a high-priority incident ticket in Jira and assigns to the on-call engineer.", iconType: "action" }
    ],
    connections: [
      { from: "rc-1", to: "rc-2" },
      { from: "rc-2", to: "rc-3" },
      { from: "rc-3", to: "rc-4" },
      { from: "rc-4", to: "rc-5" },
      { from: "rc-4", to: "rc-6" },
      { from: "rc-5", to: "rc-7" }
    ]
  },
  {
    id: "wf-bruteforce-block",
    name: "Brute Force Active Directory Defender",
    description: "Monitors Auth logs for brute force patterns. Automatically blocks brute-forcing IPs at the firewall and locks AD accounts.",
    active: true,
    triggerType: "siem",
    triggerEndpoint: "/v1/webhooks/siem-bruteforce",
    createdAt: "2026-05-15T09:15:00Z",
    lastRun: "2026-05-21T18:22:00Z",
    successRate: 94,
    nodes: [
      { id: "bf-1", name: "SIEM Auth Failures", type: "ElasticsearchTrigger", status: "success", description: "Triggers on 20+ failed login events for single account within 5 mins.", iconType: "trigger" },
      { id: "bf-2", name: "IP GeoIP Lookup", type: "MaxMind", status: "success", description: "Identifies country and ISP for the attacking IP.", iconType: "intel" },
      { id: "bf-3", name: "Is Domestic IP?", type: "Decision", status: "success", description: "Determines if source IP matches corporate subnet or employee home office country.", iconType: "condition" },
      { id: "bf-4", name: "Block IP in Fortigate", type: "FortigateFirewall", status: "success", description: "Sends command to perimeter firewall to drop traffic from offending IP.", iconType: "network" },
      { id: "bf-5", name: "Lock AD User Account", type: "ActiveDirectory", status: "success", description: "Locks domain credentials and sets AD status to LockedOut to prevent account takeover.", iconType: "action" },
      { id: "bf-6", name: "Send Alerts", type: "SlackEmail", status: "success", description: "Alerts SOC team and sends user a secure password reset link to alternative email.", iconType: "notification" }
    ],
    connections: [
      { from: "bf-1", to: "bf-2" },
      { from: "bf-2", to: "bf-3" },
      { from: "bf-3", to: "bf-4" },
      { from: "bf-3", to: "bf-5" },
      { from: "bf-4", to: "bf-6" },
      { from: "bf-5", to: "bf-6" }
    ]
  }
];

export const initialExecutions: Execution[] = [
  {
    id: "exec-9921",
    workflowId: "wf-phishing-investigation",
    workflowName: "Phishing Alert Auto-Triage & Containment",
    status: "success",
    startedAt: "2026-05-21T13:42:15Z",
    finishedAt: "2026-05-21T13:45:00Z",
    durationMs: 165000,
    triggerSource: "Webhook (Reported by: finance-clerk@company.com)",
    inputPayload: {
      reportedBy: "finance-clerk@company.com",
      subject: "URGENT: Outstanding Invoice #29381",
      senderIp: "185.220.101.44",
      links: ["https://dhl-tracking-verification-update.com/login"],
      attachments: ["invoice_payment.exe"]
    },
    outputPayload: {
      threatScore: 95,
      verdict: "Malicious Phishing Attack",
      actionsTaken: {
        ipBlocked: "185.220.101.44",
        emailsRetracted: 14,
        firewallRuleId: "FW-BLOCK-9921"
      }
    },
    logs: [
      { timestamp: "2026-05-21T13:42:15Z", nodeId: "node-1", nodeName: "User Phishing Report", message: "Successfully received reported email payload from MS Outlook Add-in.", type: "info" },
      { timestamp: "2026-05-21T13:42:20Z", nodeId: "node-2", nodeName: "Extract Artifacts", message: "Parsed attachments: [invoice_payment.exe], Parsed Links: [https://dhl-tracking-verification-update.com/login], Sender IP: 185.220.101.44", type: "info" },
      { timestamp: "2026-05-21T13:42:50Z", nodeId: "node-3", nodeName: "VirusTotal Scan", message: "Attachment SHA256 (e3b0c442...) flagged by 42/70 security vendors. Result: Ransomware/Trojan.", type: "error" },
      { timestamp: "2026-05-21T13:43:10Z", nodeId: "node-4", nodeName: "IP Reputation Lookup", message: "IP 185.220.101.44 matches known Tor Exit Node list, AbuseIPDB reports 124 abuses today.", type: "warning" },
      { timestamp: "2026-05-21T13:43:20Z", nodeId: "node-5", nodeName: "Assess Threat Score", message: "Threat score computed: 95 (Critical Threshold exceeded). Routing to mitigation branch.", type: "success" },
      { timestamp: "2026-05-21T13:43:40Z", nodeId: "node-6", nodeName: "Notify Security Channel", message: "Alert payload successfully dispatched to Slack #soc-alerts.", type: "info" },
      { timestamp: "2026-05-21T13:44:10Z", nodeId: "node-7", nodeName: "Auto-Block Sender IP", message: "API call to Palo Alto: Block rule updated. 185.220.101.44 dropped at border firewall.", type: "success" },
      { timestamp: "2026-05-21T13:45:00Z", nodeId: "node-8", nodeName: "Retract Email from Inbox", message: "Graph API: Swept 14 occurrences of subject 'URGENT: Outstanding Invoice #29381' from user inboxes.", type: "success" }
    ]
  },
  {
    id: "exec-9920",
    workflowId: "wf-bruteforce-block",
    workflowName: "Brute Force Active Directory Defender",
    status: "success",
    startedAt: "2026-05-21T18:21:40Z",
    finishedAt: "2026-05-21T18:22:00Z",
    durationMs: 20000,
    triggerSource: "SIEM Auth Log Monitor",
    inputPayload: {
      targetUser: "jsmith",
      failedAttempts: 24,
      sourceIp: "82.102.23.111",
      attackerGeo: "Russia",
      logPattern: "Failure Reason: Unknown user name or bad password"
    },
    outputPayload: {
      ipBlocked: "82.102.23.111",
      userLocked: "jsmith",
      adStatus: "LockedOut"
    },
    logs: [
      { timestamp: "2026-05-21T18:21:40Z", nodeId: "bf-1", nodeName: "SIEM Auth Failures", message: "Detected 24 logon failures from IP 82.102.23.111 targeting user account jsmith.", type: "info" },
      { timestamp: "2026-05-21T18:21:42Z", nodeId: "bf-2", nodeName: "IP GeoIP Lookup", message: "Resolved source IP geo-location: Moscow, Russian Federation. ISP: Delta Telecom.", type: "info" },
      { timestamp: "2026-05-21T18:21:45Z", nodeId: "bf-3", nodeName: "Is Domestic IP?", message: "IP matches untrusted list. Outside corporate subnet range. Mitigation triggered.", type: "warning" },
      { timestamp: "2026-05-21T18:21:50Z", nodeId: "bf-4", nodeName: "Block IP in Fortigate", message: "Fortigate firewall block payload sent. Attacking IP blocked for 30 days.", type: "success" },
      { timestamp: "2026-05-21T18:21:55Z", nodeId: "bf-5", nodeName: "Lock AD User Account", message: "Active Directory command succeeded: User account 'jsmith' is locked.", type: "success" },
      { timestamp: "2026-05-21T18:22:00Z", nodeId: "bf-6", nodeName: "Send Alerts", message: "Slack notification sent. User notified via backup mobile phone.", type: "success" }
    ]
  },
  {
    id: "exec-9919",
    workflowId: "wf-phishing-investigation",
    workflowName: "Phishing Alert Auto-Triage & Containment",
    status: "failed",
    startedAt: "2026-05-21T12:10:00Z",
    finishedAt: "2026-05-21T12:10:15Z",
    durationMs: 15000,
    triggerSource: "Webhook (Reported by: admin@company.com)",
    inputPayload: {
      reportedBy: "admin@company.com",
      subject: "Vulnerability Scanning Notification",
      senderIp: "127.0.0.1",
      links: [],
      attachments: []
    },
    outputPayload: null,
    logs: [
      { timestamp: "2026-05-21T12:10:00Z", nodeId: "node-1", nodeName: "User Phishing Report", message: "Received forwarded payload from admin.", type: "info" },
      { timestamp: "2026-05-21T12:10:05Z", nodeId: "node-2", nodeName: "Extract Artifacts", message: "Extraction failed: Email contains no links or attachments to extract.", type: "warning" },
      { timestamp: "2026-05-21T12:10:10Z", nodeId: "node-3", nodeName: "VirusTotal Scan", message: "VT Scan skipped: No target artifacts present.", type: "info" },
      { timestamp: "2026-05-21T12:10:15Z", nodeId: "node-5", nodeName: "Assess Threat Score", message: "Execution error: Attempted to compute score on null values. Division by zero in module.", type: "error" }
    ]
  }
];

// Helper to run simulated workflow execution
export function runMockWorkflowSimulation(
  workflow: Workflow,
  inputPayload: any,
  onUpdate: (execution: Execution) => void,
  onComplete: (execution: Execution) => void
) {
  const executionId = `exec-${Math.floor(1000 + Math.random() * 9000)}`;
  const startedAt = new Date().toISOString();
  
  // Set all nodes to pending
  const initializedNodes = workflow.nodes.map(n => ({
    ...n,
    status: 'pending' as const
  }));

  let execution: Execution = {
    id: executionId,
    workflowId: workflow.id,
    workflowName: workflow.name,
    status: 'running',
    startedAt,
    triggerSource: `Manual Trigger (from Dashboard)`,
    inputPayload,
    logs: [
      { timestamp: startedAt, nodeId: workflow.nodes[0].id, nodeName: workflow.nodes[0].name, message: `Workflow manually triggered by SOC Manager.`, type: 'info' }
    ]
  };

  onUpdate(execution);

  // Simple execution pipeline: follow connections or traverse list
  let currentNodeIndex = 0;
  
  const executeNextNode = () => {
    if (currentNodeIndex >= workflow.nodes.length) {
      // Completed successfully
      execution.status = 'success';
      execution.finishedAt = new Date().toISOString();
      execution.durationMs = Date.now() - new Date(execution.startedAt).getTime();
      execution.logs.push({
        timestamp: execution.finishedAt,
        nodeId: 'end',
        nodeName: 'End',
        message: 'Workflow execution completed successfully.',
        type: 'success'
      });
      execution.outputPayload = {
        status: "success",
        incidentMitigated: true,
        completionTime: execution.finishedAt
      };
      
      onComplete(execution);
      return;
    }

    const node = workflow.nodes[currentNodeIndex];
    execution.currentNodeId = node.id;
    execution.currentNodeName = node.name;
    
    // Set current node status to running
    execution.logs.push({
      timestamp: new Date().toISOString(),
      nodeId: node.id,
      nodeName: node.name,
      message: `Running node '${node.name}' (${node.type})...`,
      type: 'info'
    });
    
    onUpdate({ ...execution });

    // Delay simulating work
    setTimeout(() => {
      // Check if node is simulated to fail
      const isFailedNode = node.type === 'Decision' && inputPayload.forceFailure;
      
      if (isFailedNode) {
        execution.status = 'failed';
        execution.finishedAt = new Date().toISOString();
        execution.durationMs = Date.now() - new Date(execution.startedAt).getTime();
        execution.logs.push({
          timestamp: execution.finishedAt,
          nodeId: node.id,
          nodeName: node.name,
          message: `Node '${node.name}' failed: Conditional check failed. Force abort.`,
          type: 'error'
        });
        onComplete(execution);
        return;
      }

      // Generate random descriptive logs depending on node type
      let logMessage = `Node completed successfully.`;
      if (node.iconType === 'intel') {
        logMessage = `Threat lookup completed: 0 threats for domain/file. Clean reputation score.`;
        if (inputPayload.suspicious) {
          logMessage = `Threat lookup flagged: Flagged by 18/64 reputation vendors as MALICIOUS.`;
        }
      } else if (node.iconType === 'network') {
        logMessage = `Perimeter firewall policies updated successfully. Access block list persistent.`;
      } else if (node.iconType === 'notification') {
        logMessage = `Slack notification sent to security response room #alerts.`;
      } else if (node.iconType === 'action') {
        logMessage = `Endpoint EDR agent pulled logs successfully. Logs ingested to central index.`;
      }

      execution.logs.push({
        timestamp: new Date().toISOString(),
        nodeId: node.id,
        nodeName: node.name,
        message: logMessage,
        type: inputPayload.suspicious && node.iconType === 'intel' ? 'warning' : 'success'
      });

      currentNodeIndex++;
      executeNextNode();
    }, 1500); // 1.5 seconds per node
  };

  // Start execution loop after initial delay
  setTimeout(executeNextNode, 1000);
}
