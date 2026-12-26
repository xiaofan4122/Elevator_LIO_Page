(() => {
  'use strict';

  const translations = {
    en: {
      page_title: 'Elevator-LIO: Robust LiDAR-Inertial Odometry for Multi-Floor Navigation under Elevator-Induced Non-Inertial Motion',
      code_page_title: 'Elevator-LIO Code Repository',

      nav_abstract: 'Abstract',
      nav_videos: 'Videos',
      replay_title: 'Mapping Replays',
      nav_validation: 'Validation',
      nav_dataset: 'Dataset',
      nav_mapping: 'Mapping',
      nav_results: 'Results',
      nav_method: 'Method',
      mob_validation: 'Closed-Loop Validation',
      mob_dataset: 'Real-World Dataset',
      mob_mapping: 'Mapping Results',
      mob_results: 'Quantitative Results',
      mob_method: 'Methodology',

      hero_badge: 'Multi-Floor Localization · LiDAR-Inertial Odometry · Non-Inertial Motion',
      hero_title_html: '<span class="title-accent">Elevator-LIO</span>: Robust LiDAR-Inertial Odometry for Multi-Floor Navigation under Elevator-Induced Non-Inertial Motion',
      hero_subtitle: 'Continuous cross-floor state estimation and consistent multi-floor mapping across moving elevators via decoupled non-inertial IESKF propagation, event-triggered zero-state updates, and adaptive voxelization.',
      btn_code: 'Code',
      btn_video: 'Video',
      btn_benchmarks: 'View Benchmarks',
      teaser_caption: 'Elevator-LIO explicitly models elevator-induced non-inertial motion for continuous and robust LiDAR-inertial localization across floors.',

      hl_1: 'Elevator Sequences',
      hl_2: '< 1 cm Height Error',
      hl_3: 'Hilti 2022–23',
      hl_4: 'Orin Nano Real-Time',

      abs_eyebrow: 'Overview',
      abs_title: 'Abstract',
      abs_body_html: 'This paper presents <strong class="hl">Elevator-LIO</strong>, a LiDAR-inertial odometry framework that maintains <strong class="hl">continuous robot localization during elevator travel</strong>. A <strong class="hl">mode-dependent iterated error-state Kalman filter</strong> jointly estimates robot motion relative to the cabin and elevator motion in the world frame, and falls back to conventional LIO in ordinary indoor environments. The <strong class="hl">mode manager</strong> detects entry and exit from LiDAR ranging statistics and estimated states. At cabin stops, <strong class="hl">zero-velocity and zero-acceleration updates</strong> suppress accumulated vertical drift. An observability analysis explains how entry conditions and stop-time constraints enable this correction. <strong class="hl">Adaptive voxel downsampling</strong> maintains a stable number of effective points as the scene scale changes. We evaluate <strong class="hl">20 self-collected sequences containing 79 elevator rides</strong>. Localization remains continuous across all sequences, with <strong class="hl">terminal height errors relative to revisited floors below 1 cm in 17 sequences</strong>. Fully automatic operation completes 18 sequences, while Campus1 and Mall1 require manual entry triggers. We also test <strong class="hl">four public M2DGR lift sequences</strong> with automatic mode switching: against independent total-station measurements, absolute net floor-height errors are <strong class="hl">0.073–0.310 m</strong>. Tests on <strong class="hl">Hilti 2022/2023</strong> show competitive performance in standard indoor scenarios.',

      val_eyebrow: '01 · Cross-Floor Consistency',
      val_title: 'Closed-Loop Cross-Floor Validation',
      val_lead_html: 'This sequence validates cross-floor consistency via <strong>two consecutive closed-loop routes</strong>: the handheld sensor ascends by elevator under aggressive in-cabin motion, returns via the staircase at the opposite end of the building, and closes the loop at the <code>world</code> origin twice.',
      ch1_title: 'Cabin Entry',
      ch2_title: 'Elevator Ride 1',
      ch3_title: 'Stair Return 1',
      ch4_title: 'Elevator Ride 2',
      ch5_title: 'Stair Return 2',
      ch6_title: 'Origin Closure',
      hud_legend_map: '3D Map & Trajectory',
      hud_legend_cam: 'First-Person Inset',
      studio_play: 'Play',
      studio_pause: 'Pause',
      studio_annotations: 'Annotations',
      tl_key_inertial: 'Inertial (Corridor / Stairs)',
      tl_key_elevator: 'Non-Inertial (Elevator Ride + Exit ZUPT)',
      tl_key_verified: 'Origin Loop Closure (01:02 & 02:06)',
      val_caption: 'Interactive closed-loop demo: click to inspect elevator decoupling, exit zero-state updates, and both origin loop closures.',

      ds_eyebrow: '02 · Benchmark Dataset',
      ds_title: 'Real-World Elevator Dataset',
      ds_kicker: 'Data Acquisition Platform',
      ds_heading: 'Handheld Multi-Sensor Rig and Diverse Environments',
      ds_text: 'We evaluate Elevator-LIO on 20 self-collected real-world sequences with 79 elevator rides, covering Office, Dormitory, Campus, and Mall environments, as well as the public M3DGR Elevator01 benchmark. The sequences include handheld and vehicle-mounted acquisition, large-scale multi-floor mapping, long vertical traversal (up to 138.9 m cumulative vertical travel in Dormitory4), dynamic pedestrians, and mirrored elevator interiors.',
      ds_chip_1: 'Mid-360 LiDAR + IMU',
      ds_chip_2: 'Jetson Orin Nano 4GB',
      ds_chip_3: 'Industrial Camera',
      ds_chip_4: '4 Scene Types · 79 Rides',
      ds_handheld_link: 'Open-Source Handheld CAD and PTP Sync Repo',
      ds_rig_caption: 'Synchronized handheld platform equipped with a Mid360 LiDAR, a Jetson Orin Nano, and an industrial camera for reproducible cross-floor elevator evaluation.',
      ds_gallery_title: 'Complete Sequence Gallery (20 Sequences)',
      ds_gallery_sub: 'Point cloud map, 3D trajectory, and vertical elevation profile per sequence',
      ds_fullres: 'Full Resolution',
      ds_gallery_caption: 'The dataset covers standard, large-scale, long-vertical, and dynamic scenarios, with each sequence visualized by its map, trajectory, and vertical motion profile.',

      map_eyebrow: '03 · Qualitative Mapping',
      map_title: 'Representative Cross-Floor Mapping Results',
      map_lead: 'Representative real-world sequences show that Elevator-LIO maintains continuous localization across mixed horizontal and vertical motion, producing consistent cross-floor maps in large-scale buildings and remaining stable during long elevator travel.',
      map_tag_1: 'Large-Scale Multi-Floor',
      map_tag_2: 'Long Vertical',
      map_cap_1: 'Representative office and campus sequences demonstrate large-scale cross-floor mapping across complex buildings, including repeated elevator transitions and trajectory revisits.',
      map_cap_2: 'Dormitory sequences evaluate long-range vertical consistency during repeated floor-by-floor traversal (138.9 m cumulative vertical travel in Dormitory4) and direct return to the starting floor.',

      res_eyebrow: '04 · Quantitative Evaluation',
      res_title: 'Experimental Results',
      fail_kicker: 'Why Conventional LIO Fails',
      fail_title: 'Baseline Failure-Mode Statistics',
      fail_sub_html: 'All four representative inertial-frame LIO baselines fail across all 20 real-world elevator sequences, exhibiting either <strong>Type-I Failure</strong> (quasi-static drift overlaying distinct floors onto one map) or <strong>Type-II Failure</strong> (severe IMU–LiDAR conflict causing pose jumps and divergence).',
      th_scenario: 'Scenario',
      td_overall: 'Overall',
      fail_note_html: 'Reported as <strong class="st-ok">Success</strong> / <strong class="st-t1">Type-I Failure</strong> (Drift) / <strong class="st-t2">Type-II Failure</strong> (Divergence) across all 20 real-world elevator sequences.',
      fail_cap: 'Elevator-LIO maintains accurate multi-floor mapping, whereas Point-LIO overlays floors (Type-I) and FAST-LIO2 diverges (Type-II).',

      abl_title: 'Elevator Scenario Ablation Results',
      abl_sub: 'Terminal vertical error (m) of Elevator-LIO variants across all 20 real-world sequences',
      flt_all_20: 'All (20)',
      flt_office: 'Office (10)',
      flt_dorm: 'Dormitory (4)',
      flt_campus: 'Campus (4)',
      flt_mall: 'Mall (2)',
      th_scene: 'Scene',
      th_sequence: 'Sequence',
      th_seq_info: 'Sequence Information',
      th_z_err: 'Terminal z-Error (m) ↓',
      th_rides_html: 'Elevator Rides<br><span class="th-sub">(Missed / Total)</span>',
      th_ratio_html: 'Elev. Ratio<br><span class="th-sub">(%)</span>',
      th_len_html: 'Traj. Len.<br><span class="th-sub">(m)</span>',
      th_no_zupt_html: 'No Zero-State<br>Update',
      th_map_reset_html: 'Map<br>Reset',
      th_no_adapt_html: 'No Adaptive<br>Downsampling',
      th_full_html: 'Full<br><span class="th-sub">(Ours)</span>',
      abl_note_html: '<em>No Zero-State Update</em> omits the exit update; <em>Map Reset</em> rebuilds the map after each floor transition; <em>No Adaptive Downsampling</em> uses fixed 0.2 m voxels; <em>Full</em> is the complete system. <em>Missed / Total</em> reports actual misses from the independent entry evaluation (premature entries excluded, nonzero misses highlighted). Errors are signed, and ↓ denotes smaller absolute error. Bold blue and underlined values mark the best and second-best results, including ties. <span class="cell-fail cell-fail-inline">×</span> denotes an absolute error above 10 m.',

      m3dgr_kicker: 'Public Elevator Benchmark',
      m3dgr_title: 'M3DGR Elevator01 Sequence',
      m3dgr_sub: 'Detects both rides (−4.08 m / +4.16 m) with clean floor separation; CT-LIO merges floors and FAST-LIO2 diverges.',

      rt_kicker: 'Onboard Performance',
      rt_title: 'Embedded Runtime (Jetson Orin Nano 10 W)',
      rt_sub: 'Sustained 50 Hz LiDAR / 200 Hz IMU real-time execution (ms).',
      th_module: 'Module',
      th_mean: 'Mean',
      td_preproc: 'Preprocessing',
      td_map_upd: 'Map update',
      td_total: 'Total',
      td_cpu: 'CPU (% of one core)',
      td_rss: 'Peak RSS (MiB)',

      lt_kicker: 'Architecture Ablation',
      lt_title: 'Tightly vs. Loosely Coupled Estimation',
      lt_sub: '20 sequences (79 rides): tight coupling eliminates divergence with 1.4 cm median terminal error.',
      th_variant: 'Variant',
      th_ride_lvl: 'Ride level (79)',
      th_seq_lvl: 'Seq. level (20)',
      th_med_m_html: 'Med.<br><span class="th-sub">(m) ↓</span>',
      td_std_lio: 'Standard LIO',
      td_loose: 'Loose',
      td_loose_zupt: 'Loose + ZUPT',
      td_tight_ours: 'Tight (Ours)',

      sim_kicker: 'Model Sensitivity',
      sim_title: 'Simulation Robustness Analysis',
      sim_sub_html: 'Return-to-origin height error (m) under controlled gravity and inclination perturbations.',
      th_pert_type: 'Perturbation Type',
      th_small: 'Small',
      th_medium: 'Medium',
      th_large: 'Large',
      td_grav_drift: 'Time-Varying Gravity Drift',
      td_cabin_inc: 'Cabin Inclination Error',
      td_grav_mis: 'Initial Gravity Misalignment',
      td_combined: 'Combined Perturbation',

      hilti_title: 'Standard Inertial Environments (Hilti 2022 / 2023)',
      hilti_sub: 'Absolute translational RMSE (m) with entry detection disabled — best on 10 and second-best on 3 of 17 sequences with 0 failures (official scores: 222.6 on 2022, 325.4 on 2023)',
      flt_all_17: 'All (17)',
      th_dataset: 'Dataset',
      th_ours_html: 'Elevator-LIO<br><span class="th-sub">(Ours)</span>',
      hilti_note_html: 'These sequences evaluate ordinary inertial operation with the entry detector disabled. The marked Elevator-LIO runs (<sup>‡</sup>, <sup>†</sup>) use five-frame map initialization; <sup>†</sup> Exp03 also uses the FAST-LIO2 score gate with threshold 0.9. Other entries retain the baseline configuration. Errors are evaluated at the ground-truth points after alignment using the official evaluation code. Bold blue and underlined values indicate the best and second-best results; <span class="cell-fail cell-fail-inline">×</span> indicates failure.',

      meth_eyebrow: '05 · Methodology',
      meth_title: 'Elevator-LIO Overview',
      meth_lead_1: 'Elevator-LIO addresses the reference-frame inconsistency that arises when a robot is carried by a moving elevator. Conventional LiDAR-inertial odometry assumes an inertial world frame, whereas inside an elevator the IMU senses elevator-induced motion and the LiDAR mainly observes cabin-relative geometry.',
      meth_lead_2: 'The system falls back to standard LIO behavior in ordinary indoor spaces and switches to a non-inertial elevator mode after cabin entry. Its pipeline integrates sensor buffering, static IMU initialization, adaptive LiDAR downsampling, mode-dependent propagation, IESKF-based LiDAR update, exit-stage zero-state correction, and incremental ikd-Tree mapping.',
      meth_overview_cap: 'System overview of Elevator-LIO: pre-processing with adaptive downsampling, mode-dependent IESKF state estimation with exit-time zero-state update, and incremental ikd-Tree mapping.',

      prop_kicker: 'Core State Model',
      prop_title: 'Mode-Dependent Propagation',
      prop_text: 'Elevator-LIO decouples the robot motion relative to the elevator from the elevator transport motion. In non-inertial mode, the elevator-related coupling and transport-state blocks in the error-state transition and noise-injection matrices are activated. In inertial mode, these blocks are disabled, recovering standard LIO propagation.',
      prop_badge_1: 'Non-Inertial: Elevator Blocks Active',
      prop_badge_2: 'Inertial: Standard LIO Formulation',
      prop_cap: 'Elevator-related state-transition and noise-injection blocks are activated only in non-inertial mode, while standard LIO propagation is recovered in inertial mode.',

      exit_kicker: 'Drift Suppression',
      exit_title: 'Event-Triggered Exit Update',
      exit_text: 'Because elevator displacement and velocity are unobservable to in-cabin LiDAR during the ride, Elevator-LIO triggers a zero-state update when the cabin stops: it enforces zero-velocity and zero-acceleration pseudo-measurements, re-anchors the estimated elevator displacement into the robot position, and resets elevator states and covariance.',
      exit_step_1_html: '<strong>Zero-State Update:</strong> Enforces zero vertical velocity and acceleration upon cabin stop.',
      exit_step_2_html: '<strong>Displacement Re-Anchoring:</strong> Transfers estimated vertical displacement into the global robot state.',
      exit_step_3_html: '<strong>Clean State Reset:</strong> Resets elevator states and covariance before returning to inertial mode.',
      exit_cap: 'The exit update suppresses accumulated vertical drift and restores global consistency when the elevator stops.',

      mod_eyebrow: '06 · System Components',
      mod_title: 'Supporting Modules',
      mod1_kicker: 'Mode Switching',
      mod1_title: 'Elevator Mode Manager',
      mod1_text: 'Elevator entry is detected via sustained spatial confinement (94th-percentile LiDAR depth below 3 m), achieving 68/79 on-time entries (86.1% recall, 91.9% precision) and completing 18/20 sequences fully automatically. Elevator exit is detected from the sliding-window variance of estimated vertical velocity, firing on time for 77/79 rides (51/51 across multi-stop sequences).',
      mod2_kicker: 'Scale Adaptation',
      mod2_title: 'Geometry-Aware Adaptive Downsampling',
      mod2_text: 'A feedback-driven front-end adjusts the voxel size online between 0.05 m and 0.8 m to keep the effective point rate near 20,000 points/s. This preserves geometric conditioning inside confined elevator cabins and narrow stairwells while maintaining real-time efficiency in expansive halls.',

      footer_p1_html: 'This page was built using the <a href="https://github.com/eliahuhorwitz/Academic-project-page-template" target="_blank" rel="noopener">Academic Project Page Template</a> which was adopted from the <a href="https://nerfies.github.io" target="_blank" rel="noopener">Nerfies</a> project page. You are free to borrow the source code of this website, we just ask that you link back to this page in the footer.',
      footer_p2_html: 'This website is licensed under a <a rel="license noopener" href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank">Creative Commons Attribution-ShareAlike 4.0 International License</a>.',

      zoom_inspect: 'Inspect',
      zoom_map: 'Zoom Map',
      zoom_comp: 'Zoom Comparison',
      zoom_plot: 'Inspect Plot',
      zoom_pipe: 'Inspect Pipeline',

      code_badge: 'Elevator-LIO',
      code_title: 'Code Repository',
      code_p1: 'Source code and setup instructions for ROS 1 Noetic and ROS 2 Humble are available on GitHub.',
      code_open: 'View on GitHub',
      code_back: 'Back to Project Page',

      hudCues: [
        { start: 0,   end: 16,  stage: 'Stage 01 / 06', tone: 'inertial', badge: 'INERTIAL MODE', text: 'Departing from the world origin on the starting floor and walking toward the elevator.' },
        { start: 16,  end: 19,  stage: 'Stage 01 / 06', tone: 'elevator', badge: 'CABIN ENTRY DETECTED', text: 'Entering the closed cabin; sustained LiDAR depth drop triggers transition into non-inertial mode.' },
        { start: 19,  end: 32,  stage: 'Stage 02 / 06', tone: 'elevator', badge: 'NON-INERTIAL · RIDE 1', text: 'Elevator ascends one floor while the operator vigorously spirals the handheld rig; decoupled IESKF tracks both.' },
        { start: 32,  end: 36,  stage: 'Stage 02 / 06', tone: 'verified', badge: 'EXIT ZERO-STATE UPDATE', text: 'Cabin stops; zero-velocity & zero-acceleration constraints suppress vertical drift and re-anchor height.' },
        { start: 36,  end: 46,  stage: 'Stage 03 / 06', tone: 'inertial', badge: 'INERTIAL MODE · UPPER FLOOR', text: 'Stepping onto the upper floor and walking down the corridor toward the far staircase.' },
        { start: 46,  end: 54,  stage: 'Stage 03 / 06', tone: 'inertial', badge: 'STAIRCASE DESCENT 1', text: 'Walking down the stairs back to the starting floor to cross-validate the elevator height estimate.' },
        { start: 54,  end: 60,  stage: 'Stage 03 / 06', tone: 'inertial', badge: 'INERTIAL MODE · RETURN', text: 'Returning along the starting-floor corridor; trajectory realigns cleanly with the outgoing path.' },
        { start: 60,  end: 66,  stage: 'Stage 03 / 06', tone: 'verified', badge: 'LOOP 1 CLOSURE AT ORIGIN', text: 'First closed-loop revisit at the world origin — confirming accurate vertical displacement across Loop 1.' },
        { start: 66,  end: 76,  stage: 'Stage 03 / 06', tone: 'inertial', badge: 'INERTIAL MODE · LOOP 2', text: 'Heading back from the world origin toward the elevator for the second cross-floor loop.' },
        { start: 76,  end: 96,  stage: 'Stage 04 / 06', tone: 'elevator', badge: 'NON-INERTIAL · RIDE 2', text: 'Second elevator ascent with vigorous in-cabin handheld oscillations; vertical motion remains cleanly decoupled.' },
        { start: 96,  end: 99,  stage: 'Stage 04 / 06', tone: 'verified', badge: 'EXIT ZERO-STATE UPDATE', text: 'Second cabin stop triggers zero-state update and elevator state reset before exiting onto the upper floor.' },
        { start: 99,  end: 107, stage: 'Stage 05 / 06', tone: 'inertial', badge: 'INERTIAL MODE · 2-FLOOR MAP', text: 'Traversing the upper corridor again — upper and starting floors stay cleanly separated with zero overlap.' },
        { start: 107, end: 115, stage: 'Stage 05 / 06', tone: 'inertial', badge: 'STAIRCASE DESCENT 2', text: 'Second staircase descent back down to the starting floor.' },
        { start: 115, end: 124, stage: 'Stage 06 / 06', tone: 'inertial', badge: 'INERTIAL MODE · FINAL RETURN', text: 'Walking back down the starting-floor corridor with consistent alignment onto previous passes.' },
        { start: 124, end: 999, stage: 'Stage 06 / 06', tone: 'verified', badge: 'CLOSED-LOOP VERIFIED', text: 'Exact return to the world origin marker after two consecutive elevator-up / stair-down loops.' }
      ]
    },

    zh: {
      page_title: 'Elevator-LIO：面向电梯非惯性运动下跨楼层导航的鲁棒激光惯性里程计',
      code_page_title: 'Elevator-LIO 代码仓库说明',

      nav_abstract: '摘要',
      nav_videos: '视频',
      replay_title: '建图回放',
      nav_validation: '闭环验证',
      nav_dataset: '数据集',
      nav_mapping: '建图结果',
      nav_results: '实验结果',
      nav_method: '方法原理',
      mob_validation: '跨楼层闭环验证',
      mob_dataset: '真实电梯数据集',
      mob_mapping: '跨楼层建图结果',
      mob_results: '定量实验结果',
      mob_method: '方法原理',

      hero_badge: '跨楼层定位 · 激光惯性里程计 · 非惯性运动',
      hero_title_html: '<span class="title-accent">Elevator-LIO</span>：面向电梯非惯性运动下跨楼层导航的鲁棒激光惯性里程计',
      hero_subtitle: '通过解耦非惯性 IESKF 状态传播、停梯事件触发零态更新与自适应体素降采样，实现移动电梯内的连续跨楼层定位与全局一致多楼层建图。',
      btn_code: '代码',
      btn_video: '视频',
      btn_benchmarks: '查看实验结果',
      teaser_caption: 'Elevator-LIO 显式建模电梯引入的非惯性运动，在跨楼层乘梯过程中实现连续与鲁棒的激光惯性定位。',

      hl_1: '电梯实测序列',
      hl_2: '< 1 cm 终端高程误差',
      hl_3: 'Hilti 2022–23',
      hl_4: 'Orin Nano 实时运行',

      abs_eyebrow: '概述',
      abs_title: '摘要',
      abs_body_html: '本文提出 <strong class="hl">Elevator-LIO</strong>，一种能够在电梯运行期间保持<strong class="hl">机器人连续定位</strong>的激光惯性里程计框架。系统构建了<strong class="hl">模式相关的迭代误差状态卡尔曼滤波器（IESKF）</strong>，联合估计机器人相对轿厢的局部运动与电梯在世界坐标系下的垂直运动，并在常规室内环境中自然退化为标准 LIO。<strong class="hl">电梯模式管理器</strong>利用激光测距统计特征与估计垂直速度检测进出梯事件，并在电梯停稳时触发<strong class="hl">零速度与零加速度更新</strong>以抑制累积高程漂移。本文同时给出可观性分析，阐明进梯初始条件与停梯约束如何共同实现垂向漂移校正。此外，<strong class="hl">自适应体素降采样</strong>策略在开阔楼层与狭小轿厢的剧烈尺度切换中维持稳定的有效点数。我们在包含 <strong class="hl">79 次乘梯过程的 20 条自采真实序列</strong>上进行评测：系统在全部序列中均保持连续定位，其中 <strong class="hl">17 条序列相对重访楼层的终端高程误差低于 1 cm</strong>；全自动模式切换完成 18 条序列，Campus1 与 Mall1 需手动触发进梯。在 <strong class="hl">4 条公开 M2DGR 电梯序列</strong>的全自动测试中，与独立全站仪真值对比的绝对净楼层高程误差为 <strong class="hl">0.073–0.310 m</strong>。在 <strong class="hl">Hilti 2022/2023</strong> 标准惯性数据集上的评测进一步验证了方法在常规室内场景下的竞争力。',

      val_eyebrow: '01 · 跨楼层一致性验证',
      val_title: '跨楼层闭环验证',
      val_lead_html: '该序列通过<strong>连续两圈“乘梯上行 + 步行下楼”闭环路线</strong>验证跨楼层一致性：手持设备在轿厢内伴随剧烈晃动乘梯上楼，随后经大楼另一侧楼梯步行返回，并两次精确回到 <code>world</code> 原点。',
      ch1_title: '出发与进梯',
      ch2_title: '首次乘梯上行',
      ch3_title: '楼梯返程闭环',
      ch4_title: '二次乘梯上行',
      ch5_title: '楼梯二次返程',
      ch6_title: '最终原点闭环',
      hud_legend_map: '3D 点云地图与轨迹',
      hud_legend_cam: '第一视角画面',
      studio_play: '播放',
      studio_pause: '暂停',
      studio_annotations: '实时标注',
      tl_key_inertial: '惯性模式（走廊 / 楼梯）',
      tl_key_elevator: '非惯性模式（乘梯 + 停梯更新）',
      tl_key_verified: '原点闭环重访（01:02 与 02:06）',
      val_caption: '交互式闭环演示：点击即可直观查看电梯解耦估计、停梯零态更新与两次原点闭环效果。',

      ds_eyebrow: '02 · 基准数据集',
      ds_title: '真实场景电梯数据集',
      ds_kicker: '数据采集平台',
      ds_heading: '手持多传感器采集套件与多样化真实场景',
      ds_text: '我们在包含 79 次乘梯过程的 20 条自采真实序列上对 Elevator-LIO 进行评测，覆盖办公楼（Office）、宿舍楼（Dormitory）、校园（Campus）和商场（Mall）四类场景，并在公开基准 M3DGR Elevator01 与 M2DGR 上进行了验证。数据集包含手持与轮式采集、大尺度多楼层建图、长距离垂直往返（Dormitory4 累计垂直行程达 138.9 m）、动态行人干扰与镜面轿厢反射等挑战。',
      ds_chip_1: 'Mid-360 激光雷达 + IMU',
      ds_chip_2: 'Jetson Orin Nano 4GB',
      ds_chip_3: '同步工业相机',
      ds_chip_4: '4 类场景 · 79 次乘梯',
      ds_handheld_link: '查看手持套件开源模型与 PTP 同步仓库',
      ds_rig_caption: '集成 Livox Mid-360 激光雷达、Jetson Orin Nano 与工业相机的紧凑手持采集平台，用于可复现的跨楼层电梯定位评测。',
      ds_gallery_title: '全部 20 条序列总览图',
      ds_gallery_sub: '逐条展示三维点云地图、估计轨迹与垂直高程变化曲线',
      ds_fullres: '查看高清原图',
      ds_gallery_caption: '数据集涵盖常规、大尺度、长程垂直升降与动态干扰场景，图中展示了全部序列的点云地图、轨迹与垂向运动剖面。',

      map_eyebrow: '03 · 定性建图结果',
      map_title: '代表性跨楼层建图展示',
      map_lead: '代表性真实序列建图结果表明，Elevator-LIO 能在水平行走与垂直乘梯频繁交替下保持连续定位，在大尺度建筑中重建几何一致的跨楼层地图，并在长距离多停靠乘梯中保持稳定。',
      map_tag_1: '大尺度多楼层',
      map_tag_2: '长程垂直升降',
      map_cap_1: '办公楼与校园大尺度序列展示了复杂多楼层建筑内的全局一致建图效果，包含多次跨层乘梯与轨迹重访。',
      map_cap_2: '宿舍楼长程序列评估了逐层频繁停靠与直接返回起始楼层的垂直一致性（Dormitory4 累计垂直行程达 138.9 m）。',

      res_eyebrow: '04 · 定量评估',
      res_title: '实验结果',
      fail_kicker: '传统 LIO 失效机理',
      fail_title: '基线方法失效模式统计',
      fail_sub_html: '全部四种代表性惯性系 LIO 基线在 20 条真实电梯序列中均告失效，主要表现为 <strong>Type-I 失效</strong>（准静态漂移，将不同楼层点云错误重叠到同一平面）与 <strong>Type-II 失效</strong>（IMU 与激光观测严重冲突，导致位姿跳变与系统发散）。',
      th_scenario: '场景',
      td_overall: '总计',
      fail_note_html: '按 <strong class="st-ok">成功</strong> / <strong class="st-t1">Type-I 失效</strong>（重叠漂移） / <strong class="st-t2">Type-II 失效</strong>（系统发散）统计全部 20 条真实电梯序列。',
      fail_cap: 'Elevator-LIO 准确分离各楼层并保持全局一致建图；Point-LIO 出现 Type-I 楼层重叠失效，FAST-LIO2 出现 Type-II 发散失效。',

      abl_title: '电梯场景消融实验',
      abl_sub: '全部 20 条真实序列下 Elevator-LIO 各消融变体的终端垂直误差（m）',
      flt_all_20: '全部 (20)',
      flt_office: '办公楼 (10)',
      flt_dorm: '宿舍楼 (4)',
      flt_campus: '校园 (4)',
      flt_mall: '商场 (2)',
      th_scene: '场景',
      th_sequence: '序列',
      th_seq_info: '序列信息',
      th_z_err: '终端垂直误差 (m) ↓',
      th_rides_html: '乘梯检测<br><span class="th-sub">(漏检 / 总数)</span>',
      th_ratio_html: '乘梯占比<br><span class="th-sub">(%)</span>',
      th_len_html: '轨迹长度<br><span class="th-sub">(m)</span>',
      th_no_zupt_html: '无零态<br>更新',
      th_map_reset_html: '地图<br>重置',
      th_no_adapt_html: '无自适应<br>降采样',
      th_full_html: '完整系统<br><span class="th-sub">(本文)</span>',
      abl_note_html: '<em>无零态更新</em>去掉停梯零速/零加速度约束；<em>地图重置</em>在到达新楼层后清空重建 ikd-Tree；<em>无自适应降采样</em>使用固定 0.2 m 体素；<em>完整系统</em>为完整 Elevator-LIO。<em>漏检 / 总数</em>来自独立进梯检测评估（不含提前触发，非零漏检高亮）。误差带正负号，↓ 表示绝对误差越小越优；加粗蓝色与下划线分别表示最优与次优（含并列），<span class="cell-fail cell-fail-inline">×</span> 表示绝对误差超过 10 m。',

      m3dgr_kicker: '公开电梯基准',
      m3dgr_title: 'M3DGR Elevator01 序列',
      m3dgr_sub: '检测到两次乘梯（−4.08 m / +4.16 m）并清晰分离楼层；CT-LIO 楼层重叠，FAST-LIO2 发散。',

      rt_kicker: '端侧实时性能',
      rt_title: '嵌入式运行耗时（Jetson Orin Nano 10 W）',
      rt_sub: '50 Hz 激光与 200 Hz IMU 下稳定实时输出（单位：ms）。',
      th_module: '模块',
      th_mean: '均值',
      td_preproc: '预处理与模式检测',
      td_map_upd: '状态提交与地图更新',
      td_total: '单帧总耗时',
      td_cpu: '单核 CPU 占用率',
      td_rss: '峰值内存占用 (MiB)',

      lt_kicker: '架构消融',
      lt_title: '紧耦合与松耦合架构对比',
      lt_sub: '20 条序列（79 次乘梯）：紧耦合实现 0 发散，中位终端误差降至 1.4 cm。',
      th_variant: '方案',
      th_ride_lvl: '单次乘梯 (79)',
      th_seq_lvl: '序列级 (20)',
      th_med_m_html: '中位数<br><span class="th-sub">(m) ↓</span>',
      td_std_lio: '标准 LIO',
      td_loose: '松耦合',
      td_loose_zupt: '松耦合 + ZUPT',
      td_tight_ours: '紧耦合（本文）',

      sim_kicker: '模型敏感性',
      sim_title: '仿真扰动鲁棒性分析',
      sim_sub_html: '可控重力漂移、轿厢倾角与初始对准扰动下的返回原点高程误差（m）。',
      th_pert_type: '扰动类型',
      th_small: '轻度',
      th_medium: '中度',
      th_large: '重度',
      td_grav_drift: '时变重力漂移',
      td_cabin_inc: '轿厢倾角误差',
      td_grav_mis: '初始重力对准误差',
      td_combined: '复合扰动',

      hilti_title: '标准惯性环境评测（Hilti 2022 / 2023）',
      hilti_sub: '关闭进梯检测器时的绝对平移误差 RMSE（m）——全部 17 条序列 0 失效，其中 10 项第一、3 项第二（官方总分：2022 年 222.6 / 2023 年 325.4）',
      flt_all_17: '全部 (17)',
      th_dataset: '数据集',
      th_ours_html: 'Elevator-LIO<br><span class="th-sub">(本文)</span>',
      hilti_note_html: '本表在关闭进梯检测器条件下评估常规惯性定位性能。带标记序列（<sup>‡</sup>、<sup>†</sup>）采用 5 帧地图初始化；<sup>†</sup> Exp03 同时启用阈值为 0.9 的 FAST-LIO2 score gate，其余序列均保持统一基线配置。误差按官方对齐评测脚本计算；加粗蓝色与下划线分别为最优和次优结果，<span class="cell-fail cell-fail-inline">×</span> 表示失效。',

      meth_eyebrow: '05 · 方法原理',
      meth_title: 'Elevator-LIO 系统总览',
      meth_lead_1: 'Elevator-LIO 针对机器人乘梯时的参考系不一致问题设计：传统激光惯性里程计假设世界系为惯性系，而在运行中的电梯轿厢内，IMU 感知的是电梯与机器人的叠加运动，而激光雷达主要观测相对轿厢的局部几何。',
      meth_lead_2: '系统在常规室内空间中保持标准 LIO 行为，进入轿厢后自动切换至非惯性电梯模式。整体流水线集成时序缓存、静态 IMU 初始化、自适应激光降采样、模式相关状态传播、基于 IESKF 的激光更新、停梯零态更新与增量 ikd-Tree 建图。',
      meth_overview_cap: 'Elevator-LIO 系统总览：包含自适应降采样预处理、带停梯零态更新的模式相关 IESKF 状态估计以及增量 ikd-Tree 建图。',

      prop_kicker: '核心状态模型',
      prop_title: '模式相关状态传播',
      prop_text: 'Elevator-LIO 将机器人相对轿厢的运动与电梯垂直运动显式解耦。在非惯性模式下，误差状态转移矩阵与噪声注入矩阵中的电梯耦合及状态块被激活；在惯性模式下，相关分块全部置零关闭，系统严格退化为标准 LIO 传播模型。',
      prop_badge_1: '非惯性模式：激活电梯状态块',
      prop_badge_2: '惯性模式：退化为标准 LIO',
      prop_cap: '误差状态转移矩阵与噪声注入矩阵中的电梯相关分块仅在非惯性模式下激活，在惯性模式下自动恢复标准 LIO 传播。',

      exit_kicker: '漂移抑制',
      exit_title: '事件触发停梯更新',
      exit_text: '乘梯期间轿厢内激光雷达无法直接观测电梯的垂直位移与速度，因此当检测到电梯停稳时，Elevator-LIO 触发零态更新：施加零速度与零加速度伪观测约束以抑制累积漂移，将电梯垂直位移重锚定至机器人全局位置，并重置电梯状态与协方差。',
      exit_step_1_html: '<strong>零态约束更新：</strong>在轿厢停稳瞬间施加垂直零速度与零加速度观测约束。',
      exit_step_2_html: '<strong>垂直位移重锚定：</strong>将估计的电梯垂直位移吸收并写回机器人世界系位置。',
      exit_step_3_html: '<strong>电梯状态重置：</strong>清零电梯子状态并变换协方差，平稳切回惯性模式。',
      exit_cap: '停梯更新在电梯停止瞬间有效抑制累积垂直漂移，恢复跨楼层全局位置一致性。',

      mod_eyebrow: '06 · 系统组件',
      mod_title: '核心支撑模块',
      mod1_kicker: '模式切换',
      mod1_title: '电梯模式管理器',
      mod1_text: '进梯检测基于 94 分位激光深度持续低于 3 m 的受限空间特征，在 79 次乘梯中实现 68/79 准时检出（86.1% 召回率、91.9% 精确率），全自动完成 18/20 条序列；出梯检测基于估计电梯垂直速度的滑动窗口方差双峰特征，77/79 次准时退出（多停靠序列 51/51 全部准时）。',
      mod2_kicker: '尺度自适应',
      mod2_title: '几何感知自适应降采样',
      mod2_text: '基于反馈控制的前端在 0.05 m 至 0.8 m 间在线调节体素尺寸，使有效点数稳定维持在约 20,000 点/秒。该机制在狭小轿厢与楼梯间保留充足几何约束，同时在开阔大厅避免计算冗余。',

      footer_p1_html: '本页面基于 <a href="https://github.com/eliahuhorwitz/Academic-project-page-template" target="_blank" rel="noopener">Academic Project Page Template</a> 构建（源自 <a href="https://nerfies.github.io" target="_blank" rel="noopener">Nerfies</a> 项目主页模板）。欢迎借鉴本页源码，仅需在页脚保留来源链接。',
      footer_p2_html: '本网站采用 <a rel="license noopener" href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank">知识共享署名-相同方式共享 4.0 国际许可协议（CC BY-SA 4.0）</a>。',

      zoom_inspect: '放大查看',
      zoom_map: '放大地图',
      zoom_comp: '放大对比',
      zoom_plot: '查看曲线',
      zoom_pipe: '查看框图',

      code_badge: 'Elevator-LIO',
      code_title: '代码仓库',
      code_p1: '可在 GitHub 查看源码以及 ROS 1 Noetic 和 ROS 2 Humble 的安装指南。',
      code_open: '前往 GitHub',
      code_back: '返回项目主页',

      hudCues: [
        { start: 0,   end: 16,  stage: '阶段 01 / 06', tone: 'inertial', badge: '惯性模式', text: '从起始楼层的 world 原点出发，沿走廊步入电梯轿厢。' },
        { start: 16,  end: 19,  stage: '阶段 01 / 06', tone: 'elevator', badge: '检测到进梯', text: '进入封闭轿厢后激光最大测距骤降，自动切换至非惯性电梯模式。' },
        { start: 19,  end: 32,  stage: '阶段 02 / 06', tone: 'elevator', badge: '非惯性模式 · 第 1 次乘梯', text: '电梯上行一层期间手持设备剧烈画圈晃动，解耦 IESKF 同步稳定跟踪两种运动。' },
        { start: 32,  end: 36,  stage: '阶段 02 / 06', tone: 'verified', badge: '停梯零态更新', text: '电梯停稳后触发零速度与零加速度约束，抑制垂直漂移并重锚定全局高度。' },
        { start: 36,  end: 46,  stage: '阶段 03 / 06', tone: 'inertial', badge: '惯性模式 · 上层楼道', text: '走出轿厢进入上一楼层，沿走廊行至大楼另一端楼梯间。' },
        { start: 46,  end: 54,  stage: '阶段 03 / 06', tone: 'inertial', badge: '第 1 次楼梯下行', text: '经楼梯步行返回起始楼层，用于交叉验证电梯垂直位移估计精度。' },
        { start: 54,  end: 60,  stage: '阶段 03 / 06', tone: 'inertial', badge: '惯性模式 · 返程对齐', text: '沿起始楼层走廊返回，轨迹与出发路径高度贴合无明显漂移。' },
        { start: 60,  end: 66,  stage: '阶段 03 / 06', tone: 'verified', badge: '第 1 圈原点闭环', text: '首次闭环重访 world 原点，验证第 1 圈跨楼层垂直位移准确无误。' },
        { start: 66,  end: 76,  stage: '阶段 03 / 06', tone: 'inertial', badge: '惯性模式 · 开启第 2 圈', text: '从 world 原点再次折返前往电梯，开始第二圈跨楼层验证。' },
        { start: 76,  end: 96,  stage: '阶段 04 / 06', tone: 'elevator', badge: '非惯性模式 · 第 2 次乘梯', text: '第二次乘梯上行并在轿厢内施加剧烈手持扰动，垂直升降依然清晰解耦。' },
        { start: 96,  end: 99,  stage: '阶段 04 / 06', tone: 'verified', badge: '停梯零态更新', text: '二次停梯触发零态更新与电梯状态重置，随后平稳切回惯性模式走出轿厢。' },
        { start: 99,  end: 107, stage: '阶段 05 / 06', tone: 'inertial', badge: '惯性模式 · 双层清晰分离', text: '再次穿过上层走廊，三维点云地图中上下两层清晰分离、无任何重叠。' },
        { start: 107, end: 115, stage: '阶段 05 / 06', tone: 'inertial', badge: '第 2 次楼梯下行', text: '经楼梯第二次步行返回起始楼层。' },
        { start: 115, end: 124, stage: '阶段 06 / 06', tone: 'inertial', badge: '惯性模式 · 最终返程', text: '沿起始楼层走廊返回实验室，与前两次轨迹保持一致对齐。' },
        { start: 124, end: 999, stage: '阶段 06 / 06', tone: 'verified', badge: '双闭环验证通过', text: '完成连续两圈“乘梯上行 + 步行下楼”后精确回到 world 原点标志处。' }
      ]
    }
  };

  window.ELEVATOR_I18N = {
    translations,
    getInitialLang() {
      const params = new URLSearchParams(window.location.search);
      const urlLang = params.get('lang');
      if (urlLang === 'zh' || urlLang === 'en') return urlLang;
      try {
        const saved = window.localStorage.getItem('elevator_lio_lang');
        if (saved === 'zh' || saved === 'en') return saved;
      } catch (_) {}
      return 'en';
    },
    apply(lang) {
      const target = lang === 'zh' ? 'zh' : 'en';
      const dict = translations[target];
      document.documentElement.lang = target === 'zh' ? 'zh-CN' : 'en';

      try {
        window.localStorage.setItem('elevator_lio_lang', target);
      } catch (_) {}

      const isCodePage = document.body.classList.contains('code-page-body');
      document.title = isCodePage ? dict.code_page_title : dict.page_title;

      document.querySelectorAll('[data-i18n]').forEach((el) => {
        const key = el.dataset.i18n;
        if (Object.prototype.hasOwnProperty.call(dict, key)) {
          el.textContent = dict[key];
        }
      });

      document.querySelectorAll('[data-i18n-html]').forEach((el) => {
        const key = el.dataset.i18nHtml;
        if (Object.prototype.hasOwnProperty.call(dict, key)) {
          el.innerHTML = dict[key];
        }
      });

      document.querySelectorAll('.lang-btn[data-lang]').forEach((btn) => {
        const active = btn.dataset.lang === target;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });

      window.ELEVATOR_I18N.current = target;
      window.dispatchEvent(new CustomEvent('elevator:langchange', { detail: { lang: target, dict } }));
    },
    current: 'en'
  };
})();
