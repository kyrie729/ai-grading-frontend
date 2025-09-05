import json
from jinja2 import Template
from typing import List, Dict
import re
import uuid

def create_test_paper(text):

    text = text.replace("'", '"')
 

    text = re.sub(r'\\[ntr"]', '', text)  
    text = re.sub(r'\\+', '', text)       
    text = ' '.join(text.split())
    data = json.loads(text.replace("'", '"'))
    # 生成唯一ID后缀
    unique_id = uuid.uuid4().hex[:8]  # 取前8位作为后缀，例如 radarChart_a1b2c3d4
     # 构造带后缀的ID
    radar_chart_id = f"radarChart_{unique_id}"
    bar_chart_id = f"barChart_{unique_id}"

    # HTML模板
    template_str = """
<html_rander>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
  <style>
    .hqs-container {
      max-width: 1200px;
      padding-top: 30px
    }

    .hqs-title {
      text-align: center;
      color: #667eea;
      margin-bottom: 30px;
      font-size: 28px;
    }

    .hqs-chart-container {
      margin-bottom: 30px;
    }

    .hqs-chart-title {
      text-align: center;
      color: #667eea;
      margin-bottom: 20px;
      font-size: 20px;
      font-weight: 600;
    }

    .hqs-charts-wrapper {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 20px;
    }

    .hqs-chart-item {
      height: 400px;
    }

    @media (max-width: 768px) {
      .hqs-charts-wrapper {
        grid-template-columns: 1fr;
      }
      
      .hqs-chart-item {
        height: 300px;
      }
    }

    .hqs-stats-cards {
      display: flex;
      gap: 20px;
      margin-bottom: 30px;
      flex-wrap: wrap;
    }

    .hqs-stat-card {
      flex: 1;
      background: white;
      border-radius: 16px;
      padding: 20px;
      display: flex;
      align-items: center;
      gap: 20px;
      box-shadow: 0 8px 25px rgba(0,0,0,0.15);
      transition: all 0.3s ease;
      position: relative;
      overflow: hidden;
    }

    .hqs-stat-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 4px;
      background: rgba(255,255,255,0.3);
    }

    .hqs-stat-card:hover {
      transform: translateY(-8px);
      box-shadow: 0 12px 35px rgba(0,0,0,0.25);
    }

    .hqs-stat-icon-wrapper {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      flex-shrink: 0;
    }

    .hqs-stat-card.hqs-total .hqs-stat-icon-wrapper {
      background: rgba(255, 215, 0, 0.2);
      color: #ffd700;
    }

    .hqs-stat-card.hqs-scored .hqs-stat-icon-wrapper {
      background: rgba(76, 175, 80, 0.2);
      color: #4caf50;
    }

    .hqs-stat-card.hqs-deducted .hqs-stat-icon-wrapper {
      background: rgba(255, 82, 82, 0.2);
      color: #ff5252;
    }

    .hqs-stat-content {
      flex: 1;
    }

    .hqs-stat-card.hqs-total {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .hqs-stat-card.hqs-scored {
      background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
      color: white;
    }

    .hqs-stat-card.hqs-deducted {
      background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
      color: white;
    }

    .hqs-stat-number {
      font-size: 32px;
      font-weight: bold;
      margin: 5px 0;
      line-height: 1;
    }

    .hqs-stat-label {
      font-size: 14px;
      opacity: 0.9;
      margin-top: 5px;
    }

    .hqs-decorative-element {
      position: absolute;
      opacity: 0.1;
      font-size: 40px;
      right: -10px;
      bottom: -10px;
    }

    .hqs-table {
      width: 100%;
      border-collapse: collapse;
      background-color: white;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 6px 20px rgba(0,0,0,0.15);
      margin-bottom: 40px;
      table-layout: fixed;
    }

    .hqs-table th, .hqs-table td {
      text-align: center;
      border-bottom: 1px solid #eee;
      padding: 12px 8px;
    }
   
    .hqs-table th {
      background: linear-gradient(180deg, #667eea, #764ba2);
      color: white;
      font-weight: 600;
    }

    .hqs-table td {
      padding: 10px 5px;
    }

    .hqs-table th:nth-child(1), .hqs-table td:nth-child(1) { width: 10%; }
    .hqs-table th:nth-child(2), .hqs-table td:nth-child(2) { width: 10%; }
    .hqs-table th:nth-child(3), .hqs-table td:nth-child(3) { width: 10%; }
    .hqs-table th:nth-child(4), .hqs-table td:nth-child(4) { width: 10%; }
    .hqs-table th:nth-child(5), .hqs-table td:nth-child(5) { width: 60%; }

    .hqs-table tr:nth-child(even) {
      background-color: #f8f9fa;
    }

    .hqs-table tr:hover {
      background-color: #e3f2fd;
      transition: background-color 0.3s ease;
    }

    .hqs-reason-cell {
      max-width: 200px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      cursor: pointer;
      position: relative;
    }

    .hqs-reason-cell:hover::after {
      content: attr(data-full);
      position: absolute;
      left: 0;
      top: 100%;
      background: #fff;
      border: 1px solid #ccc;
      padding: 12px;
      z-index: 10;
      width: 320px;
      word-wrap: break-word;
      box-shadow: 0 4px 12px rgba(0,0,0,0.2);
      border-radius: 8px;
      font-size: 14px;
      line-height: 1.4;
    }

    .hqs-progress-container {
      width: 100%;
      height: 8px;
      background-color: #e0e0e0;
      border-radius: 4px;
      overflow: hidden;
      margin: 8px 0;
    }

    .hqs-progress-bar {
      height: 100%;
      border-radius: 4px;
      transition: width 0.3s ease;
    }

    .hqs-progress-bar.hqs-perfect {
      background: linear-gradient(90deg, #4caf50, #8bc34a);
    }

    .hqs-progress-bar.hqs-good {
      background: linear-gradient(90deg, #ff9800, #ffc107);
    }

    .hqs-progress-bar.hqs-poor {
      background: linear-gradient(90deg, #f44336, #ff5722);
    }

    .hqs-cards-container {
        display: grid;
        grid-template-columns: 1fr;
        gap: 25px;
        margin-top: 30px;
        align-items: stretch;
    }

    .hqs-card {
      background: white;
      border-radius: 16px;
      padding: 25px;
      box-shadow: 0 8px 25px rgba(0,0,0,0.15);
      transition: all 0.3s ease;
      position: relative;
      overflow: hidden;
    }

    .hqs-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 4px;
      background: linear-gradient(90deg, #667eea, #764ba2);
    }

    .hqs-card:hover {
      transform: translateY(-8px);
      box-shadow: 0 12px 35px rgba(0,0,0,0.25);
    }

    .hqs-card-title {
      font-size: 20px;
      font-weight: 600;
      margin-bottom: 15px;
      color: #667eea;
      display: flex;
      align-items: center;
      gap: 10px;
    }

    .hqs-ul {
      list-style-type: none;
      padding-left: 0;
    }

    .hqs-li {
      margin-bottom: 12px;
      position: relative;
      padding-left: 25px;
      line-height: 1.5;
    }

    .hqs-li::before {
      content: "•";
      color: #764ba2;
      position: absolute;
      left: 0;
      top: 0;
      font-size: 20px;
    }

    .hqs-footer {
      text-align: center;
      margin-top: 50px;
      color: white;
      font-size: 14px;
      opacity: 0.9;
    }

    .hqs-perfect-score {
      color: #4caf50;
      font-weight: bold;
    }

    .hqs-partial-score {
      color: #ff9800;
      font-weight: bold;
    }

    .hqs-low-score {
      color: #f44336;
      font-weight: bold;
    }

    @media (max-width: 768px) {
      .hqs-stats-cards {
        flex-direction: column;
      }
      
      .hqs-cards-container {
        grid-template-columns: 1fr;
      }
      
      .hqs-table th, .hqs-table td {
        padding: 8px 4px;
        font-size: 12px;
      }
      
      .hqs-reason-cell {
        max-width: 100px;
      }
      
      .hqs-table th:nth-child(1), .hqs-table td:nth-child(1) { width: 15%; }
      .hqs-table th:nth-child(2), .hqs-table td:nth-child(2) { width: 15%; }
      .hqs-table th:nth-child(3), .hqs-table td:nth-child(3) { width: 15%; }
      .hqs-table th:nth-child(4), .hqs-table td:nth-child(4) { width: 15%; }
      .hqs-table th:nth-child(5), .hqs-table td:nth-child(5) { width: 50%; }
      
      .hqs-stat-card {
        min-width: auto;
      }
    }
  </style>

  <div class="hqs-container">
    <h1 class="hqs-title"><i class="fas fa-robot"></i> AI 改卷结果分析报告</h1>

    <!-- 统计卡片 -->
    <div class="hqs-stats-cards">
      <div class="hqs-stat-card hqs-total">
        <div class="hqs-stat-icon-wrapper">
          <i class="fas fa-star"></i>
        </div>
        <div class="hqs-stat-content">
          <div class="hqs-stat-number" id="totalScore">{{ total_score }}</div>
          <div class="hqs-stat-label">总得分</div>
        </div>
        <div class="hqs-decorative-element">
          <i class="fas fa-trophy"></i>
        </div>
      </div>
      <div class="hqs-stat-card hqs-scored">
        <div class="hqs-stat-icon-wrapper">
          <i class="fas fa-check-circle"></i>
        </div>
        <div class="hqs-stat-content">
          <div class="hqs-stat-number" id="fullScore">{{ full_score }}</div>
          <div class="hqs-stat-label">满分</div>
        </div>
        <div class="hqs-decorative-element">
          <i class="fas fa-award"></i>
        </div>
      </div>
      <div class="hqs-stat-card hqs-deducted">
        <div class="hqs-stat-icon-wrapper">
          <i class="fas fa-minus-circle"></i>
        </div>
        <div class="hqs-stat-content">
          <div class="hqs-stat-number" id="deductedScore">{{ deducted_score }}</div>
          <div class="hqs-stat-label">扣分</div>
        </div>
        <div class="hqs-decorative-element">
          <i class="fas fa-exclamation-triangle"></i>
        </div>
      </div>
    </div>

    
    <div class="hqs-chart-container">
      <!-- 图表展示 -->
      <div class="hqs-chart-title">---------------------------- <i class="fas fa-chart-bar"></i> 答题情况分析 ----------------------------</div>
      <div class="hqs-charts-wrapper">
        <div class="hqs-chart-item" id="{{ radar_chart_id }}"></div>
        <div class="hqs-chart-item" id="{{ bar_chart_id }}"></div>
      </div>
      
     <!-- 表格展示改卷结果 -->
     <div class="hqs-chart-title">---------------------------- <i class="fas fa-table"></i> 详细答题情况 ----------------------------</div>
      <table class="hqs-table">
        <thead>
          <tr>
            <th><i class="fas fa-list-ol"></i> 题号</th>
            <th><i class="fas fa-trophy"></i> 得分</th>
            <th><i class="fas fa-star"></i> 满分</th>
            <th><i class="fas fa-chart-line"></i> 进度</th>
            <th><i class="fas fa-comment"></i> 评语</th>
          </tr>
        </thead>
        <tbody id="resultTableBody">
          {% for item in result_data %}
          <tr>
            <td>{{ item.number }}</td>
            <td class="{% if item.score == item.full_score %}hqs-perfect-score{% elif item.score >= item.full_score * 0.8 %}hqs-partial-score{% else %}hqs-low-score{% endif %}">{{ item.score }}</td>
            <td>{{ item.full_score }}</td>
            <td>
              <div class="hqs-progress-container">
                <div class="hqs-progress-bar {% if (item.score / item.full_score * 100) == 100 %}hqs-perfect{% elif (item.score / item.full_score * 100) >= 80 %}hqs-good{% else %}hqs-poor{% endif %}" style="width: {{ (item.score / item.full_score * 100) | int }}%"></div>
              </div>
              <div style="font-size: 12px; color: #666;">{{ (item.score / item.full_score * 100) | int }}%</div>
            </td>
            <td class="hqs-reason-cell" data-full="{{ item.reason }}">{{ item.reason }}</td>
          </tr>
          {% endfor %}
        </tbody>
      </table>

      
    </div>


    <!-- 卡片展示分析结果 -->
    <div class="hqs-cards-container">
      <div class="hqs-card">
        <div class="hqs-card-title"><i class="fas fa-exclamation-circle"></i> 薄弱点分析</div>
        <ul class="hqs-ul">
          {% for point in analysis.weak_points %}
          <li class="hqs-li">{{ point }}</li>
          {% endfor %}
        </ul>
      </div>

      <div class="hqs-card">
        <div class="hqs-card-title"><i class="fas fa-lightbulb"></i> 提升建议</div>
        <ul class="hqs-ul">
          {% for area in analysis.strengthening_areas %}
          <li class="hqs-li">{{ area }}</li>
          {% endfor %}
        </ul>
      </div>

      <div class="hqs-card">
        <div class="hqs-card-title"><i class="fas fa-tasks"></i> 学习建议</div>
        <ul class="hqs-ul">
          {% for suggestion in analysis.subjection %}
          <li class="hqs-li">{{ suggestion }}</li>
          {% endfor %}
        </ul>
      </div>
    </div>


  </div>

  
  <script>
    (function() {
      // 图表数据
      const radarData = {{ bar.radar_option | tojson }};
      const barData = {{ bar.bar_option | tojson }};

      const resultData = {{ result_data | tojson }};

      // 等待 echarts 加载完成后再执行
      function initCharts() {
        if (typeof echarts === 'undefined') {
          setTimeout(initCharts, 100);
          return;
        }

        // 初始化雷达图
        const radarChart = echarts.init(document.getElementById('{{ radar_chart_id }}'));
        radarChart.setOption(radarData);

        // 准备柱状图数据
        const barChart = echarts.init(document.getElementById('{{ bar_chart_id }}'));
        const xAxisData = resultData.map(item => item.number);
        const scoreData = resultData.map(item => item.score);
        const fullScoreData = resultData.map(item => item.full_score);
        
        barData.xAxis.data = xAxisData;
        barData.series[0].data = scoreData;
        barData.series[1].data = fullScoreData;
        
        barChart.setOption(barData);

        // 响应式处理
        window.addEventListener('resize', function() {
          radarChart.resize();
          barChart.resize();
        });
      }

      // 初始化图表
      initCharts();
    })();
  </script>
</html_rander>
    """
    
    # 计算统计信息
    total_score = sum(item['score'] for item in data['result'])
    full_score = sum(item['full_score'] for item in data['result'])
    deducted_score = full_score - total_score
    
    # 准备模板数据
    template_data = {
        'result_data': data['result'],
        'bar': data['bar'],
        'analysis': data['analysis'],
        'total_score': total_score,
        'full_score': full_score,
        'deducted_score': deducted_score,
        'radar_chart_id': radar_chart_id,
        'bar_chart_id': bar_chart_id
    }
    
    # 渲染模板
    template = Template(template_str)
    html_content = template.render(template_data)
    
    return html_content