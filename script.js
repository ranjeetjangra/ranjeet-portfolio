document.addEventListener('DOMContentLoaded', () => {
    // -----------------------------------------------------------------
    // Navigation scroll tracking
    // -----------------------------------------------------------------
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('nav a:not(.btn-nav-contact)');
    
    window.addEventListener('scroll', () => {
        let current = '';
        sections.forEach(section => {
            const sectionTop = section.offsetTop;
            const sectionHeight = section.clientHeight;
            if (pageYOffset >= (sectionTop - 120)) {
                current = section.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href').substring(1) === current) {
                link.classList.add('active');
            }
        });
    });

    // -----------------------------------------------------------------
    // Interactive Dual-Mode Observability Dashboard
    // -----------------------------------------------------------------
    const dashboardModes = {
        sre: {
            vpn: {
                title: "Broadband & L3VPN Provisioning",
                sliUptimeLabel: "Tunnel Availability (SLI)",
                sliUptimeVal: 99.98,
                sloUptimeVal: 99.90,
                sliLatencyLabel: "Provisioning Speed",
                sliLatencyVal: "3.4m",
                sloLatencyVal: "< 5.0m",
                budgetVal: 91.2,
                chartData: [99.85, 99.92, 99.95, 99.90, 99.99, 99.97, 99.98],
                desc: "SLIs measure dynamic zero-touch provisioning pipelines across Nokia SR and Cisco routers."
            },
            ticketing: {
                title: "Day 2 Automation & Ticketing MTTR",
                sliUptimeLabel: "Workflow Exec Success",
                sliUptimeVal: 98.65,
                sloUptimeVal: 98.00,
                sliLatencyLabel: "Mean Time to Resolve",
                sliLatencyVal: "11.2m",
                sloLatencyVal: "< 15.0m",
                budgetVal: 83.4,
                chartData: [98.1, 98.4, 98.9, 98.2, 98.5, 98.7, 98.65],
                desc: "Automated ticket handling triggered by telemetry alerts, driving remediation through Python action APIs."
            },
            firewall: {
                title: "Security Policy Validation (GitOps)",
                sliUptimeLabel: "Rule Compliance Rate",
                sliUptimeVal: 100.0,
                sloUptimeVal: 100.0,
                sliLatencyLabel: "CI/CD Pipeline Validation",
                sliLatencyVal: "1.8m",
                sloLatencyVal: "< 3.0m",
                budgetVal: 100.0,
                chartData: [100.0, 100.0, 100.0, 100.0, 100.0, 100.0, 100.0],
                desc: "Security-as-code audits validating security rules and whitelists on Fortigate and F5 BIG-IP before deployment."
            }
        },
        pm: {
            portal: {
                title: "Developer Portal (Backstage IDP) Engagement",
                sliUptimeLabel: "Active DAU/MAU Ratio",
                sliUptimeVal: 82.40,
                sloUptimeVal: 80.00,
                sliLatencyLabel: "Avg. Scaffold Duration",
                sliLatencyVal: "1.2m",
                sloLatencyVal: "< 2.0m",
                budgetVal: 88.5,
                chartData: [78.5, 81.2, 80.9, 81.5, 83.1, 82.0, 82.4],
                desc: "Product metrics tracking active developer engagement and template scaffolding durations on the internal developer portal (IDP)."
            },
            api_platform: {
                title: "API Platform Load & Adoption",
                sliUptimeLabel: "API Adoption Rate",
                sliUptimeVal: 95.60,
                sloUptimeVal: 90.00,
                sliLatencyLabel: "P99 API Response Duration",
                sliLatencyVal: "210ms",
                sloLatencyVal: "< 300ms",
                budgetVal: 94.8,
                chartData: [92.0, 93.1, 94.5, 93.9, 95.1, 95.3, 95.6],
                desc: "Tracking API endpoint onboarding, transaction volumes, and gateway latencies across internal microservices."
            },
            finops: {
                title: "FinOps Cost Optimization (Kubecost)",
                sliUptimeLabel: "Budget Variance Accuracy",
                sliUptimeVal: 97.80,
                sloUptimeVal: 95.00,
                sliLatencyLabel: "Waste Reclaim Interval",
                sliLatencyVal: "4.5h",
                sloLatencyVal: "< 6.0h",
                budgetVal: 96.0,
                chartData: [94.0, 96.2, 95.8, 97.1, 96.9, 97.5, 97.8],
                desc: "Financial operations metrics auditing compute waste reclaim intervals and alignment with cost budget objectives."
            }
        }
    };

    let activeMode = 'sre'; // 'sre' or 'pm'
    let activeUseCase = 'vpn'; // 'vpn', 'ticketing', 'firewall' for SRE / 'portal', 'api_platform', 'finops' for PM
    let isSimulating = false;
    let originalDataState = null;

    const modeButtons = document.querySelectorAll('.db-mode-btn');
    const sidebarContainer = document.getElementById('db-sidebar-container');
    
    const dbTitle = document.getElementById('db-usecase-title');
    const dbDesc = document.getElementById('db-usecase-desc');
    
    const dbSliUptimeLabel = document.getElementById('db-sli-uptime-label');
    const dbSliUptimeVal = document.getElementById('db-sli-uptime-val');
    const dbSloUptimeVal = document.getElementById('db-slo-uptime-val');
    
    const dbSliLatencyLabel = document.getElementById('db-sli-latency-label');
    const dbSliLatencyVal = document.getElementById('db-sli-latency-val');
    const dbSloLatencyVal = document.getElementById('db-slo-latency-val');
    
    const dbBudgetVal = document.getElementById('db-budget-val');
    const dbBudgetState = document.getElementById('db-budget-state');
    
    const chartSvg = document.getElementById('db-chart-svg');
    const simButton = document.getElementById('btn-simulate-incident');
    const logOutput = document.getElementById('db-log-output');

    // Switch Dashboard Mode (SRE vs PM)
    modeButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            if (isSimulating) return;
            
            modeButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            activeMode = btn.dataset.mode;
            activeUseCase = activeMode === 'sre' ? 'vpn' : 'portal';
            
            renderSidebar();
            updateDashboardUI();
        });
    });

    // Render the Sidebar Dynamically based on SRE/PM Mode
    function renderSidebar() {
        sidebarContainer.innerHTML = '';
        
        let buttons = [];
        if (activeMode === 'sre') {
            buttons = [
                { id: 'vpn', title: 'Broadband & L3VPN', subtitle: 'NSO Auto-Provisioning' },
                { id: 'ticketing', title: 'Day 2 MTTR Workflow', subtitle: 'Alert-to-Ticketing Pipeline' },
                { id: 'firewall', title: 'Security-as-Code Compliance', subtitle: 'GitOps Rule Validation' }
            ];
        } else {
            buttons = [
                { id: 'portal', title: 'Developer Portal (IDP)', subtitle: 'Internal Portal Adoption' },
                { id: 'api_platform', title: 'API Platform Metrics', subtitle: 'Adopted Load & Latency' },
                { id: 'finops', title: 'FinOps Optimization', subtitle: 'Compute Waste Reclaim' }
            ];
        }
        
        buttons.forEach(btn => {
            const buttonEl = document.createElement('button');
            buttonEl.className = `use-case-btn ${btn.id === activeUseCase ? 'active' : ''}`;
            buttonEl.dataset.usecase = btn.id;
            buttonEl.innerHTML = `
                <div>
                    <h4>${btn.title}</h4>
                    <p>${btn.subtitle}</p>
                </div>
                <span class="status-dot"></span>
            `;
            
            buttonEl.addEventListener('click', () => {
                if (isSimulating) return;
                
                document.querySelectorAll('.use-case-btn').forEach(b => b.classList.remove('active'));
                buttonEl.classList.add('active');
                
                activeUseCase = btn.id;
                updateDashboardUI();
            });
            
            sidebarContainer.appendChild(buttonEl);
        });
    }

    function updateDashboardUI() {
        const data = dashboardModes[activeMode][activeUseCase];
        dbTitle.textContent = data.title;
        dbDesc.textContent = data.desc;
        
        dbSliUptimeLabel.textContent = data.sliUptimeLabel;
        dbSliUptimeVal.textContent = data.sliUptimeVal + (activeUseCase === 'api_platform' || activeUseCase === 'finops' || activeUseCase === 'portal' ? '%' : '%');
        dbSloUptimeVal.textContent = data.sloUptimeVal + '%';
        
        dbSliLatencyLabel.textContent = data.sliLatencyLabel;
        dbSliLatencyVal.textContent = data.sliLatencyVal;
        dbSloLatencyVal.textContent = data.sloLatencyVal;
        
        dbBudgetVal.textContent = data.budgetVal + '%';
        
        // Color update based on health status
        if (data.sliUptimeVal < data.sloUptimeVal) {
            dbSliUptimeVal.style.color = 'var(--danger)';
            dbBudgetState.textContent = 'BREACHING';
            dbBudgetState.style.color = 'var(--danger)';
        } else {
            dbSliUptimeVal.style.color = 'var(--success)';
            dbBudgetState.textContent = 'HEALTHY';
            dbBudgetState.style.color = 'var(--success)';
        }

        renderChart(data.chartData);
    }

    // Dynamic SVG Charting
    function renderChart(dataPoints) {
        chartSvg.innerHTML = '';
        const width = chartSvg.clientWidth || 600;
        const height = chartSvg.clientHeight || 200;
        const padding = 25;
        
        const minVal = Math.min(...dataPoints) - 0.05;
        const maxVal = Math.max(...dataPoints) + 0.05;
        const range = maxVal - minVal || 1;
        
        const points = [];
        const step = (width - padding * 2) / (dataPoints.length - 1);
        
        dataPoints.forEach((val, idx) => {
            const x = padding + idx * step;
            const y = height - padding - ((val - minVal) / range) * (height - padding * 2);
            points.push({x, y});
        });
        
        let pathD = `M ${points[0].x} ${points[0].y}`;
        for (let i = 1; i < points.length; i++) {
            pathD += ` L ${points[i].x} ${points[i].y}`;
        }
        
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        line.setAttribute('d', pathD);
        line.setAttribute('fill', 'none');
        line.setAttribute('stroke', 'var(--primary)');
        line.setAttribute('stroke-width', '3');
        line.setAttribute('stroke-linecap', 'round');
        line.setAttribute('stroke-linejoin', 'round');
        chartSvg.appendChild(line);

        let areaD = `${pathD} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`;
        const area = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        area.setAttribute('d', areaD);
        area.setAttribute('fill', 'url(#chart-gradient)');
        chartSvg.appendChild(area);

        points.forEach((pt, i) => {
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', pt.x);
            circle.setAttribute('cy', pt.y);
            circle.setAttribute('r', '5');
            circle.setAttribute('fill', '#ffffff');
            circle.setAttribute('stroke', 'var(--secondary)');
            circle.setAttribute('stroke-width', '2');
            
            circle.addEventListener('mouseenter', () => {
                circle.setAttribute('r', '8');
                circle.setAttribute('fill', 'var(--accent)');
            });
            circle.addEventListener('mouseleave', () => {
                circle.setAttribute('r', '5');
                circle.setAttribute('fill', '#ffffff');
            });
            
            chartSvg.appendChild(circle);
        });

        const guide = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        guide.setAttribute('x1', padding);
        guide.setAttribute('y1', height - padding);
        guide.setAttribute('x2', width - padding);
        guide.setAttribute('y2', height - padding);
        guide.setAttribute('stroke', 'var(--border-color)');
        guide.setAttribute('stroke-width', '1');
        chartSvg.appendChild(guide);
    }

    // Initialize Sidebar and Dashboard UI
    renderSidebar();
    updateDashboardUI();
    
    window.addEventListener('resize', () => renderChart(dashboardModes[activeMode][activeUseCase].chartData));

    // Simulation Trigger
    simButton.addEventListener('click', () => {
        if (isSimulating) return;
        isSimulating = true;
        simButton.disabled = true;
        simButton.textContent = "Processing...";
        
        const activeBtn = document.querySelector('.use-case-btn.active');
        const activeDot = activeBtn.querySelector('.status-dot');
        activeDot.classList.add('burning');
        
        originalDataState = { ...dashboardModes[activeMode][activeUseCase] };
        
        let alertMsg = "";
        let recoveryMsg = "";
        
        if (activeMode === 'sre') {
            if (activeUseCase === 'vpn') {
                dashboardModes[activeMode][activeUseCase].sliUptimeVal = 99.82;
                dashboardModes[activeMode][activeUseCase].sliLatencyVal = "6.8m";
                dashboardModes[activeMode][activeUseCase].budgetVal = 87.6;
                dashboardModes[activeMode][activeUseCase].chartData.push(99.82);
                alertMsg = "ALERT [12:04] Tunnel down on Nokia 7750 PE router. L3VPN Availability degraded.";
                recoveryMsg = "SUCCESS [12:07] Automation workflow executed. Route redirected via Ansible. SLI restored.";
            } else if (activeUseCase === 'ticketing') {
                dashboardModes[activeMode][activeUseCase].sliUptimeVal = 97.40;
                dashboardModes[activeMode][activeUseCase].sliLatencyVal = "19.5m";
                dashboardModes[activeMode][activeUseCase].budgetVal = 78.2;
                dashboardModes[activeMode][activeUseCase].chartData.push(97.40);
                alertMsg = "ALERT [12:04] Day 2 ticket pipeline queue backlog exceeded. MTTR SLO breached.";
                recoveryMsg = "SUCCESS [12:07] Kafka consumer scaled on Kubernetes. Alert backlog processed.";
            } else {
                dashboardModes[activeMode][activeUseCase].sliUptimeVal = 99.10;
                dashboardModes[activeMode][activeUseCase].sliLatencyVal = "4.2m";
                dashboardModes[activeMode][activeUseCase].budgetVal = 92.4;
                dashboardModes[activeMode][activeUseCase].chartData.push(99.10);
                alertMsg = "ALERT [12:04] Unauthorized ACL policy delta detected on Juniper Core Switch pipeline.";
                recoveryMsg = "SUCCESS [12:07] GitOps roll-back executed. Switch configuration compliance restored.";
            }
        } else {
            // PM metrics simulation
            if (activeUseCase === 'portal') {
                dashboardModes[activeMode][activeUseCase].sliUptimeVal = 76.50;
                dashboardModes[activeMode][activeUseCase].sliLatencyVal = "2.8m";
                dashboardModes[activeMode][activeUseCase].budgetVal = 82.1;
                dashboardModes[activeMode][activeUseCase].chartData.push(76.50);
                alertMsg = "PRODUCT ALARM [12:04] IDP Scaffold Failure Rate exceeding 10% on Go templates. Developer friction high.";
                recoveryMsg = "PRODUCT RESOLVED [12:07] Backstage scaffolding template patched. Developer scaffold speed normalized.";
            } else if (activeUseCase === 'api_platform') {
                dashboardModes[activeMode][activeUseCase].sliUptimeVal = 88.50;
                dashboardModes[activeMode][activeUseCase].sliLatencyVal = "380ms";
                dashboardModes[activeMode][activeUseCase].budgetVal = 91.2;
                dashboardModes[activeMode][activeUseCase].chartData.push(88.50);
                alertMsg = "PRODUCT ALARM [12:04] API Gateway transaction bottleneck. P99 latency spikes on route orchestration API.";
                recoveryMsg = "PRODUCT RESOLVED [12:07] Rate-limiting configs auto-adjusted. Gateway load shed successful.";
            } else {
                dashboardModes[activeMode][activeUseCase].sliUptimeVal = 92.10;
                dashboardModes[activeMode][activeUseCase].sliLatencyVal = "7.8h";
                dashboardModes[activeMode][activeUseCase].budgetVal = 91.5;
                dashboardModes[activeMode][activeUseCase].chartData.push(92.10);
                alertMsg = "FINOPS ALARM [12:04] Compute cost anomaly detected on AWS cluster EKS-DEV. Idle compute cost spikes.";
                recoveryMsg = "FINOPS RESOLVED [12:07] Kubecost lifecycle hook triggered. Reclaimed 14 idle namespaces.";
            }
        }

        updateDashboardUI();
        
        logOutput.innerHTML = `
            <div style="color: var(--danger); font-weight: 500;">${alertMsg}</div>
            <div style="color: var(--warning); margin-top: 5px;">→ Initiating automated platform healing sequence...</div>
        `;
        
        setTimeout(() => {
            logOutput.innerHTML += `
                <div style="color: var(--accent); margin-top: 5px;">→ Reconciling telemetry state with network configuration archive...</div>
            `;
        }, 1500);

        setTimeout(() => {
            dashboardModes[activeMode][activeUseCase] = {
                ...originalDataState,
                chartData: [...originalDataState.chartData, originalDataState.sliUptimeVal]
            };
            
            updateDashboardUI();
            activeDot.classList.remove('burning');
            
            logOutput.innerHTML += `
                <div style="color: var(--success); font-weight: 500; margin-top: 5px;">${recoveryMsg}</div>
            `;
            
            isSimulating = false;
            simButton.disabled = false;
            simButton.textContent = "Simulate Network Incident";
        }, 3500);
    });

    // -----------------------------------------------------------------
    // Interactive PRD Showcase Tabs
    // -----------------------------------------------------------------
    const prdTabs = document.querySelectorAll('.prd-tab');
    const prdPanes = document.querySelectorAll('.prd-pane');

    prdTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            prdTabs.forEach(t => t.classList.remove('active'));
            prdPanes.forEach(p => p.classList.remove('active'));
            
            tab.classList.add('active');
            const targetPane = document.getElementById(`prd-${tab.dataset.tab}`);
            if (targetPane) {
                targetPane.classList.add('active');
            }
        });
    });
});
