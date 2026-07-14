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
    // Interactive Observability Dashboard
    // -----------------------------------------------------------------
    const dashboardData = {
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
    };

    let activeUseCase = 'vpn';
    let isSimulating = false;
    let originalDataState = null;

    const useCaseButtons = document.querySelectorAll('.use-case-btn');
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

    // Switch Use Case
    useCaseButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            if (isSimulating) return; // Prevent switching during active incident simulation
            
            useCaseButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            activeUseCase = btn.dataset.usecase;
            updateDashboardUI();
        });
    });

    function updateDashboardUI() {
        const data = dashboardData[activeUseCase];
        dbTitle.textContent = data.title;
        dbDesc.textContent = data.desc;
        
        dbSliUptimeLabel.textContent = data.sliUptimeLabel;
        dbSliUptimeVal.textContent = data.sliUptimeVal + '%';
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
        
        // Find min and max
        const minVal = Math.min(...dataPoints) - 0.05;
        const maxVal = Math.max(...dataPoints) + 0.05;
        const range = maxVal - minVal || 1;
        
        const points = [];
        const step = (width - padding * 2) / (dataPoints.length - 1);
        
        dataPoints.forEach((val, idx) => {
            const x = padding + idx * step;
            // invert y because SVG coordinates start from top left
            const y = height - padding - ((val - minVal) / range) * (height - padding * 2);
            points.push({x, y});
        });
        
        // Generate SVG Path
        let pathD = `M ${points[0].x} ${points[0].y}`;
        for (let i = 1; i < points.length; i++) {
            pathD += ` L ${points[i].x} ${points[i].y}`;
        }
        
        // Draw path line
        const line = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        line.setAttribute('d', pathD);
        line.setAttribute('fill', 'none');
        line.setAttribute('stroke', 'var(--primary)');
        line.setAttribute('stroke-width', '3');
        line.setAttribute('stroke-linecap', 'round');
        line.setAttribute('stroke-linejoin', 'round');
        chartSvg.appendChild(line);

        // Draw area gradient path
        let areaD = `${pathD} L ${points[points.length - 1].x} ${height - padding} L ${points[0].x} ${height - padding} Z`;
        const area = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        area.setAttribute('d', areaD);
        area.setAttribute('fill', 'url(#chart-gradient)');
        chartSvg.appendChild(area);

        // Add dots for coordinates
        points.forEach((pt, i) => {
            const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
            circle.setAttribute('cx', pt.x);
            circle.setAttribute('cy', pt.y);
            circle.setAttribute('r', '5');
            circle.setAttribute('fill', '#ffffff');
            circle.setAttribute('stroke', 'var(--secondary)');
            circle.setAttribute('stroke-width', '2');
            
            // Tooltip interactive hover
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

        // Add Grid/Guides
        const guide = document.createElementNS('http://www.w3.org/2000/svg', 'line');
        guide.setAttribute('x1', padding);
        guide.setAttribute('y1', height - padding);
        guide.setAttribute('x2', width - padding);
        guide.setAttribute('y2', height - padding);
        guide.setAttribute('stroke', 'var(--border-color)');
        guide.setAttribute('stroke-width', '1');
        chartSvg.appendChild(guide);
    }

    // Trigger Initial Render
    updateDashboardUI();
    window.addEventListener('resize', () => renderChart(dashboardData[activeUseCase].chartData));

    // Incident Simulator Trigger
    simButton.addEventListener('click', () => {
        if (isSimulating) return;
        isSimulating = true;
        simButton.disabled = true;
        simButton.textContent = "Handling Incident...";
        
        // Add danger states to the active navigation button
        const activeBtn = document.querySelector('.use-case-btn.active');
        const activeDot = activeBtn.querySelector('.status-dot');
        activeDot.classList.add('burning');
        
        // Backup original state
        originalDataState = { ...dashboardData[activeUseCase] };
        
        // Degradation parameters based on usecase
        let alertMsg = "";
        if (activeUseCase === 'vpn') {
            dashboardData[activeUseCase].sliUptimeVal = 99.82; // breaching 99.90
            dashboardData[activeUseCase].sliLatencyVal = "6.8m"; // breaching < 5.0m
            dashboardData[activeUseCase].budgetVal = 87.6;
            dashboardData[activeUseCase].chartData.push(99.82);
            alertMsg = "ALERT [09:12:04] Tunnel down on Nokia 7750 router POP-4. L3VPN Tunnel Availability degraded.";
        } else if (activeUseCase === 'ticketing') {
            dashboardData[activeUseCase].sliUptimeVal = 97.40; // breaching 98.00
            dashboardData[activeUseCase].sliLatencyVal = "19.5m"; // breaching < 15.0m
            dashboardData[activeUseCase].budgetVal = 78.2;
            dashboardData[activeUseCase].chartData.push(97.40);
            alertMsg = "ALERT [09:12:04] Kafka consumer queue backlog backlog-event-prod exceeding threshold. Automation MTTR rising.";
        } else {
            dashboardData[activeUseCase].sliUptimeVal = 99.10; // breaching 100.00
            dashboardData[activeUseCase].sliLatencyVal = "4.2m"; // breaching < 3.0m
            dashboardData[activeUseCase].budgetVal = 92.4;
            dashboardData[activeUseCase].chartData.push(99.10);
            alertMsg = "ALERT [09:12:04] GitOps security validator: unauthorized ACL injection detected on Juniper core switch pipeline.";
        }

        updateDashboardUI();
        
        // Log alerts
        logOutput.innerHTML = `
            <div style="color: var(--danger); font-weight: 500;">${alertMsg}</div>
            <div style="color: var(--warning); margin-top: 5px;">→ SLO breached. Initializing auto-healing actions via Ansible & Cisco NSO...</div>
        `;
        
        // Timeout 1: run automation repair
        setTimeout(() => {
            logOutput.innerHTML += `
                <div style="color: var(--accent); margin-top: 5px;">→ Executing reconciliation scripts on endpoint devices. Loading network states...</div>
                <div style="color: var(--accent);">→ Dynamic route adjustment. Re-syncing config archive from Git database...</div>
            `;
        }, 1500);

        // Timeout 2: resolve incident
        setTimeout(() => {
            // Restore healed stats
            dashboardData[activeUseCase] = {
                ...originalDataState,
                chartData: [...originalDataState.chartData, originalDataState.sliUptimeVal]
            };
            
            updateDashboardUI();
            activeDot.classList.remove('burning');
            
            logOutput.innerHTML += `
                <div style="color: var(--success); font-weight: 500; margin-top: 5px;">SUCCESS [09:12:07] Automation workflow executed. Devices reconciled. All SLIs restored to safe state.</div>
            `;
            
            isSimulating = false;
            simButton.disabled = false;
            simButton.textContent = "Simulate Network Incident";
        }, 3500);
    });
});
