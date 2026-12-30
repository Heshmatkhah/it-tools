ابزار **kubectl** رابط خط فرمان برای API مربوط به Kubernetes است. تقریباً همه دستورها یک شکل دارند: `kubectl <verb> <resource> <name> [flags]`، مثلاً `get pods`، `describe node web-1` و `delete deployment api`.

> 💡 یک بار تکمیل خودکار و یک alias را تنظیم کنید تا همه دستورهای زیر کوتاه‌تر شوند: `source <(kubectl completion bash)`، `alias k=kubectl`، `complete -o default -F __start_kubectl k`.

## ⚙️ پیکربندی و context

```bash
# نمایش kubeconfig ادغام‌شده
kubectl config view

# خواندن یک مقدار از آن
kubectl config view -o jsonpath='{.clusters[*].name}'

# الان به کدام کلاستر وصل هستم؟
kubectl config current-context

# فهرست همه contextها
kubectl config get-contexts

# تغییر کلاستر
kubectl config use-context <context>

# تغییر فضای نام پیش‌فرض این context
kubectl config set-context --current --namespace=<namespace>

# استفاده از یک kubeconfig دیگر فقط برای یک دستور
KUBECONFIG=~/.kube/staging.yaml kubectl get nodes

# تکمیل خودکار در shell (برای bash؛ در صورت نیاز 'zsh' یا 'fish')
source <(kubectl completion bash)
```

## 🔍 دیدن و یافتن منابع

```bash
# فهرست‌های روزمره
kubectl get pods
kubectl get pods -o wide
kubectl get pods --all-namespaces

# همه انواع منابع در یک فضای نام
kubectl get all -n <namespace>

# تعریف کامل، همان‌طور که در API server ذخیره شده است
kubectl get pod <pod> -o yaml

# فقط فیلدهایی که لازم دارید
kubectl get pods -o custom-columns='NAME:.metadata.name,NODE:.spec.nodeName'

# بیرون کشیدن یک مقدار با JSONPath
kubectl get pods -o jsonpath='{.items[*].metadata.name}'

# فیلتر بر پایه برچسب یا فیلد
kubectl get pods -l app=nginx,tier=frontend
kubectl get pods --field-selector status.phase=Running

# مرتب‌سازی خروجی
kubectl get services --sort-by=.metadata.name
kubectl get pods --sort-by='.status.containerStatuses[0].restartCount'

# تماشای تغییرها در لحظه
kubectl get pods -w

# رویدادها، جدیدترین در پایان؛ اولین جایی که هنگام گیر کردن چیزی باید دید
kubectl get events --sort-by=.lastTimestamp

# شرح کامل یک شیء
kubectl describe pod <pod>

# چه منابعی وجود دارند و نام کوتاه آن‌ها چیست؟
kubectl api-resources

# این kind چه فیلدهایی دارد؟
kubectl explain deployment.spec.template.spec.containers
```

## 🚀 ساخت، اعمال و حذف

```bash
# اعمال یک مانیفست؛ در صورت نیاز ساخته یا به‌روزرسانی می‌شود
kubectl apply -f ./manifest.yaml

# اعمال همه فایل‌های یک پوشه، به‌صورت بازگشتی
kubectl apply -R -f ./k8s/

# اعمال یک overlay از kustomize
kubectl apply -k ./overlays/production

# تولید مانیفست به‌جای ساختن شیء
kubectl create deployment web --image=nginx --dry-run=client -o yaml > web.yaml

# ساخت سریع اشیای موردی
kubectl create deployment web --image=nginx:1.27
kubectl run debug --image=busybox -it --rm -- sh
kubectl expose deployment web --port=80 --target-port=8080 --type=ClusterIP

# پیش از اعمال ببینید چه چیزی تغییر می‌کند
kubectl diff -f ./manifest.yaml

# ویرایش یک شیء در $EDITOR شما
kubectl edit deployment web

# تغییر یک فیلد بدون ویرایشگر
kubectl patch deployment web -p '{"spec":{"replicas":4}}'

# حذف
kubectl delete -f ./manifest.yaml
kubectl delete pod <pod> --grace-period=0 --force
```

## 📈 مقیاس‌دهی و rollout

```bash
# مقیاس‌دهی یک deployment، یا مقیاس‌دهی از روی مانیفست
kubectl scale deployment web --replicas=3
kubectl scale --replicas=3 -f web.yaml

# مقیاس‌دهی فقط اگر اکنون 3 replica دارد
kubectl scale --current-replicas=3 --replicas=5 deployment/web

# مقیاس‌دهی خودکار افقی
kubectl autoscale deployment web --min=2 --max=10 --cpu-percent=70

# انتشار یک ایمیج جدید
kubectl set image deployment/web nginx=nginx:1.27

# تماشای روند rollout
kubectl rollout status deployment/web

# تاریخچه rollout و بازگشت به نسخه قبلی
kubectl rollout history deployment/web
kubectl rollout undo deployment/web
kubectl rollout undo deployment/web --to-revision=2

# راه‌اندازی دوباره همه podهای یک deployment (برای گرفتن پیکربندی یا secretهای جدید)
kubectl rollout restart deployment/web

# توقف موقت و ادامه rollout
kubectl rollout pause deployment/web
kubectl rollout resume deployment/web
```

## 📜 لاگ‌ها و اشکال‌زدایی

```bash
# لاگ‌های یک pod
kubectl logs <pod>

# دنبال کردن زنده لاگ‌ها
kubectl logs -f <pod>

# یک کانتینر مشخص در pod چندکانتینری
kubectl logs -f <pod> -c <container>

# آنچه کانتینر قبلی پیش از خرابی چاپ کرده است
kubectl logs <pod> --previous

# فقط خروجی اخیر
kubectl logs <pod> --since=10m --tail=100

# لاگ همه podهای دارای یک برچسب
kubectl logs -l app=web --all-containers --max-log-requests=10

# باز کردن shell در یک کانتینر در حال اجرا
kubectl exec -it <pod> -- sh
kubectl exec -it <pod> -c <container> -- bash

# اجرای یک دستور تکی
kubectl exec <pod> -- env

# کپی فایل به داخل و خارج
kubectl cp <pod>:/var/log/app.log ./app.log
kubectl cp ./config.yaml <pod>:/etc/app/config.yaml

# دسترسی به یک service یا pod از رایانه خودتان
kubectl port-forward pod/<pod> 8080:80
kubectl port-forward svc/<service> 8080:80

# افزودن کانتینر اشکال‌زدایی به یک pod در حال اجرا (مناسب ایمیج‌های distroless)
kubectl debug -it <pod> --image=busybox --target=<container>

# یک pod موقت روی یک node مشخص
kubectl debug node/<node> -it --image=busybox

# مصرف منابع (به metrics-server نیاز دارد)
kubectl top node
kubectl top pod
kubectl top pod <pod> --containers
```

## 🔐 بخش Secret و ConfigMap

```bash
# ساخت secret از مقدارهای مستقیم یا فایل‌ها
kubectl create secret generic db-creds \
  --from-literal=username=jane \
  --from-literal=password=s3cr3t
kubectl create secret generic tls-key --from-file=./tls.key

# ساخت secret برای pull از رجیستری
kubectl create secret docker-registry regcred \
  --docker-server=ghcr.io --docker-username=<user> --docker-password=<token>

# ساخت configmap هم به همین شکل است
kubectl create configmap app-config --from-file=./config.yaml
kubectl create configmap app-config --from-literal=LOG_LEVEL=debug

# خواندن یک secret (مقدارها base64 هستند)
kubectl get secret db-creds -o jsonpath='{.data.password}' | base64 -d

# همه کلیدها یک‌جا
kubectl get secret db-creds -o go-template='{{range $k,$v := .data}}{{$k}}={{$v | base64decode}}{{"\n"}}{{end}}'
```

## 🏷 برچسب‌ها، annotationها و فضاهای نام

```bash
# افزودن یا تغییر برچسب (--overwrite برای جایگزینی برچسب موجود)
kubectl label pod <pod> env=prod --overwrite

# حذف یک برچسب
kubectl label pod <pod> env-

# کار با annotationها هم به همین شکل است
kubectl annotate deployment web kubernetes.io/change-cause="bump to 1.27"

# نمایش برچسب‌ها در فهرست
kubectl get pods --show-labels

# فضاهای نام
kubectl get namespaces
kubectl create namespace staging
kubectl delete namespace staging
```

## 🖥 مدیریت nodeها و کلاستر

```bash
# فهرست nodeها و وضعیت آن‌ها
kubectl get nodes -o wide
kubectl describe node <node>

# جلوگیری از زمان‌بندی podهای جدید روی یک node
kubectl cordon <node>

# تخلیه podها و آماده‌سازی برای نگهداری
kubectl drain <node> --ignore-daemonsets --delete-emptydir-data

# بازگرداندن به سرویس
kubectl uncordon <node>

# دور نگه داشتن podها از یک node، مگر آن‌که taint را تحمل کنند
kubectl taint nodes <node> key=value:NoSchedule

# نشانی control plane چیست؟
kubectl cluster-info

# کلاستر چه نسخه‌هایی از API را ارائه می‌کند؟
kubectl api-versions

# آیا اجازه این کار را دارم؟
kubectl auth can-i create deployments --namespace production
```

## 🧰 دستورهای یک‌خطی کاربردی

```bash
# همه podهایی که در وضعیت Running نیستند
kubectl get pods -A --field-selector=status.phase!=Running

# ده pod با بیشترین راه‌اندازی دوباره
kubectl get pods -A --sort-by='.status.containerStatuses[0].restartCount' | tail -10

# پاک‌سازی podهای evictشده
kubectl get pods -A --field-selector=status.phase=Failed -o name | xargs -r kubectl delete

# هر pod روی کدام node است
kubectl get pods -o custom-columns='POD:.metadata.name,NODE:.spec.nodeName'

# ایمیج‌های در حال اجرا در کلاستر
kubectl get pods -A -o jsonpath='{.items[*].spec.containers[*].image}' | tr ' ' '\n' | sort -u

# اجرای یک دستور در چند pod
for pod in $(kubectl get pods -l app=web -o name); do kubectl exec "$pod" -- hostname; done

# اعمال مانیفست مستقیم از یک heredoc
kubectl apply -f - <<EOF
apiVersion: v1
kind: ConfigMap
metadata:
  name: demo
data:
  LOG_LEVEL: debug
EOF
```

## 📚 منابع

- [مرجع kubectl](https://kubernetes.io/docs/reference/kubectl/)
- [مرجع سریع kubectl](https://kubernetes.io/docs/reference/kubectl/quick-reference/)
- [صفحه اصلی مستندات](https://kubernetes.io/docs/home/)
- [پشتیبانی از JSONPath در kubectl](https://kubernetes.io/docs/reference/kubectl/jsonpath/)

راهنمای سریع اصلی: https://github.com/LeCoupa/awesome-cheatsheets
