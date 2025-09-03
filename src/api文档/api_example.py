import requests
import json
import sys
import io
import warnings

# 禁用SSL警告
warnings.filterwarnings('ignore', message='Unverified HTTPS request')

# 设置UTF-8编码支持
if sys.platform == 'win32':
    sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')
    sys.stderr = io.TextIOWrapper(sys.stderr.buffer, encoding='utf-8', errors='replace')

class APIClient:
    def __init__(self, base_url="http://ai.procaas.com:3000", api_key=None, verify_ssl=False):
        self.base_url = base_url
        self.api_key = api_key
        self.verify_ssl = verify_ssl
        self.headers = {
            "AUTHORIZATION": self.api_key,
            "accept": "application/json"
        }
    
    def get_profile_id(self, application_id):
        """获取 Profile ID"""
        url = f"{self.base_url}/api/application/{application_id}"
        
        try:
            response = requests.get(url, headers=self.headers, verify=self.verify_ssl)
            response.raise_for_status()
            
            result = response.json()
            if result.get('code') == 200:
                profile_id = result['data']['id']
                print(f"[SUCCESS] 成功获取 Profile ID: {profile_id}")
                return profile_id
            else:
                print(f"[ERROR] 获取 Profile ID 失败: {result.get('message')}")
                return None
                
        except requests.exceptions.RequestException as e:
            print(f"[ERROR] 请求失败: {e}")
            return None
    
    def get_chat_id(self, profile_id):
        """获取 Chat ID"""
        url = f"{self.base_url}/api/application/{profile_id}/chat/open"
        
        try:
            response = requests.get(url, headers=self.headers, verify=self.verify_ssl)
            response.raise_for_status()
            
            result = response.json()
            if result.get('code') == 200:
                chat_id = result['data']
                print(f"[SUCCESS] 成功获取 Chat ID: {chat_id}")
                return chat_id
            else:
                print(f"❌ 获取 Chat ID 失败: {result.get('message')}")
                return None
                
        except requests.exceptions.RequestException as e:
            print(f"[ERROR] 请求失败: {e}")
            return None
    
    def send_chat_message(self, chat_id, message, image_list=None):
        """发送聊天消息"""
        # 使用正确的URL格式
        url = f"{self.base_url}/api/application/chat_message/{chat_id}"
        
        headers = self.headers.copy()
        headers["Content-Type"] = "application/json"
        
        payload = {
            "message": message,
            "re_chat": False,
            "form_data": {
                "subject": "数学",
                "grade": "初一",
                "single_select": "2",
                "multi_select": "1",
                "true_false": "0",
                "essay_num": "0",
                "application_num": "0",
                "difficulty": "中",
                "knowledge_point": "三角形",
                "region": "广东省"
                },
            "image_list": image_list or [],
            "document_list": [],
            "audio_list": []
        }
        
        try:
            print(f"[DEBUG] 发送POST请求到: {url}")
            print(f"[DEBUG] 请求头: {headers}")
            print(f"[DEBUG] 请求体: {json.dumps(payload, ensure_ascii=False)}")
            
            # 首先尝试不使用stream的请求
            response = requests.post(url, headers=headers, json=payload, verify=self.verify_ssl, stream=False)
            
            print(f"[DEBUG] 响应状态码: {response.status_code}")
            print(f"[DEBUG] 响应头: {dict(response.headers)}")
            print(f"[DEBUG] 响应内容: {response.text[:200]}...")
            
            # 如果服务器返回GET方法错误，说明是服务器端问题
            if response.status_code == 200 and "方法" in response.text and "GET" in response.text:
                print(f"[ERROR] 服务器配置错误：接受POST请求但内部处理为GET请求")
                print(f"[ERROR] 这是服务器端的问题，需要联系服务器管理员修复")
                return None
            
            response.raise_for_status()
            
            # 处理响应
            response_text = response.text
            full_response = ""
            chat_info = {}
            usage_info = {}
            
            # 检查是否为SSE格式
            if 'data: ' in response_text:
                print(f"[DEBUG] 检测到SSE格式响应")
                lines = response_text.split('\n')
                
                for line in lines:
                    line = line.strip()
                    if line and line.startswith('data: '):
                        data_str = line[6:]  # 移除 'data: ' 前缀
                        if data_str.strip():
                            try:
                                data = json.loads(data_str)
                                
                                # 保存会话信息
                                if not chat_info and data.get('chat_id'):
                                    chat_info = {
                                        'chat_id': data.get('chat_id'),
                                        'chat_record_id': data.get('chat_record_id')
                                    }
                                
                                # 保存使用量信息
                                if data.get('usage'):
                                    usage_info = data['usage']
                                
                                # 处理内容
                                if data.get('content'):
                                    content = data['content']
                                    full_response += content
                                    print(f"[AI] {content}", end='', flush=True)
                                
                                # 检查是否结束
                                if data.get('is_end'):
                                    print()  # 换行
                                    
                            except json.JSONDecodeError:
                                continue
            else:
                # 尝试直接解析JSON
                try:
                    result = json.loads(response_text)
                    if result.get('code') == 200:
                        if result.get('data'):
                            full_response = str(result['data'])
                            print(f"[AI] {full_response}")
                    else:
                        print(f"[ERROR] API返回错误: {result.get('message')}")
                        return None
                except json.JSONDecodeError:
                    full_response = response_text
                    print(f"[AI] {full_response}")
            
            print(f"\n[SUCCESS] 消息发送成功")
            if chat_info:
                print(f"[INFO] 会话ID: {chat_info['chat_id']}")
                print(f"[INFO] 记录ID: {chat_info['chat_record_id']}")
            
            if usage_info:
                print(f"[INFO] Token使用量 - 输入: {usage_info.get('prompt_tokens', 0)}, 输出: {usage_info.get('completion_tokens', 0)}, 总计: {usage_info.get('total_tokens', 0)}")
            
            if full_response:
                print(f"[COMPLETE] AI完整回复: {full_response}")
            
            return {
                'response': full_response,
                'chat_info': chat_info,
                'usage': usage_info
            }
            
        except requests.exceptions.RequestException as e:
            print(f"[ERROR] 请求失败: {e}")
            return None
    
    def upload_file(self, application_id, chat_id, file_path):
        """上传文件"""
        url = f"{self.base_url}/api/application/{application_id}/chat/{chat_id}/upload_file"
        
        headers = {
            "AUTHORIZATION": self.api_key,
            "Accept": "application/json, text/plain, */*"
        }
        
        try:
            with open(file_path, 'rb') as f:
                files = {'file': f}
                data = {'debug': 'false'}
                
                response = requests.post(url, headers=headers, files=files, data=data, verify=self.verify_ssl)
                response.raise_for_status()
                
                result = response.json()
                if result.get('code') == 200:
                    file_info = result['data'][0]
                    print(f"[SUCCESS] 文件上传成功: {file_info['name']}")
                    print(f"   File ID: {file_info['file_id']}")
                    print(f"   URL: {file_info['url']}")
                    return file_info
                else:
                    print(f"[ERROR] 文件上传失败: {result.get('message')}")
                    return None
                    
        except (requests.exceptions.RequestException, FileNotFoundError) as e:
            print(f"[ERROR] 上传失败: {e}")
            return None

def main():
    # 配置参数
    api_key = "application-309a58f2282306bc0accf8dd6115a852"
    application_id = "dbd9b112-66e2-11f0-bbb8-00163e4f3d7b"
    
    # 初始化客户端 (禁用SSL验证以支持HTTP)
    client = APIClient(api_key=api_key, verify_ssl=False)
    
    print("[START] 开始API调用示例...")
    print("=" * 50)
    
    # 1. 获取 Profile ID
    print("1. 获取 Profile ID...")
    profile_id = client.get_profile_id(application_id)
    if not profile_id:
        return
    
    print()
    
    # 2. 获取 Chat ID
    print("2. 获取 Chat ID...")
    chat_id = client.get_chat_id(profile_id)
    if not chat_id:
        return
    
    print()
    
    # 3. 发送聊天消息
    print("3. 发送聊天消息...")
    message = "你好，请介绍一下江门一职的基本情况"
    response = client.send_chat_message(chat_id, message)
    
    # 打印响应结果
    if response:
        print(f"\n[RESPONSE] 返回结果:")
        print(f"  - AI回复: {response.get('response', '无回复')}")
        print(f"  - 会话信息: {response.get('chat_info', {})}")
        print(f"  - 使用量: {response.get('usage', {})}")
    else:
        print("\n[RESPONSE] 无响应")
    
    # 4. 上传文件示例（可选）
    print("4. 上传文件示例...")
    file_path = "example.png"  # 替换为实际文件路径
    try:
        uploaded_file = client.upload_file(application_id, chat_id, file_path)
        if uploaded_file:
            # 使用上传的文件发送消息
            print("[UPLOAD] 使用上传的文件发送消息...")
            image_list = [{
                "name": uploaded_file['name'],
                "url": uploaded_file['url'],
                "file_id": uploaded_file['file_id']
            }]
            client.send_chat_message(chat_id, "请分析这张图片", image_list)
    except Exception as e:
        print(f"[WARNING] 文件上传示例跳过: {e}")
    
    print()
    print("[SUCCESS] API调用示例完成！")

if __name__ == "__main__":
    main()