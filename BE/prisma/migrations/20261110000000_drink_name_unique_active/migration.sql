-- Tên đồ uống chỉ duy nhất trong các món đang dùng; món đã gỡ không chặn thêm lại cùng tên.
DROP INDEX "Drink_name_key";
CREATE UNIQUE INDEX "Drink_name_active_key" ON "Drink"("name") WHERE "isActive";
