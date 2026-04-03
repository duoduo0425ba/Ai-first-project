-- 🌸 零花钱记账本 启动器
-- 自动启动服务器并打开浏览器

try
	-- 检查8080端口是否已在使用
	do shell script "lsof -i :8080 | grep LISTEN"
	-- 端口已在用，直接打开浏览器
on error
	-- 端口未使用，启动服务器
	do shell script "cd /Users/wilson/Ai-test && nohup python3 -m http.server 8080 > /dev/null 2>&1 &"
	delay 1.5
end try

-- 打开浏览器
do shell script "open http://localhost:8080"
