package com.yumrush.config;

import com.yumrush.model.Cart;
import com.yumrush.model.User;
import com.yumrush.model.Category;
import com.yumrush.model.FoodItem;
import com.yumrush.model.enums.FoodItemStatus;
import com.yumrush.model.enums.Role;
import com.yumrush.repository.CategoryRepository;
import com.yumrush.repository.FoodItemRepository;
import com.yumrush.repository.CartRepository;
import com.yumrush.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

/**
 * Seeds a default ADMIN account in empty databases for local demos (change password before production).
 */
@Configuration
public class DataInitializer {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    private final UserRepository userRepository;
    private final CartRepository cartRepository;
    private final PasswordEncoder passwordEncoder;
    private final CategoryRepository categoryRepository;
    private final FoodItemRepository foodItemRepository;

    public DataInitializer(
            UserRepository userRepository,
            CartRepository cartRepository,
            PasswordEncoder passwordEncoder,
            CategoryRepository categoryRepository,
            FoodItemRepository foodItemRepository) {
        this.userRepository = userRepository;
        this.cartRepository = cartRepository;
        this.passwordEncoder = passwordEncoder;
        this.categoryRepository = categoryRepository;
        this.foodItemRepository = foodItemRepository;
    }

    @Bean
    CommandLineRunner seedAdminUser() {
        return args -> {
            String email = "admin@yumrush.com";
            if (userRepository.existsByEmail(email)) {
                return;
            }

            User admin = new User();
            admin.setEmail(email);
            admin.setPasswordHash(passwordEncoder.encode("Admin@123"));
            admin.setFullName("YumRush Admin");
            admin.setRole(Role.ADMIN);

            admin = userRepository.save(admin);

            Cart cart = new Cart();
            cart.setUser(admin);
            cartRepository.save(cart);

            log.warn("Seeded default admin user {} - change password before production", email);
        };
    }

    @Bean
    CommandLineRunner seedSampleMenu() {
        return args -> {
            if (!categoryRepository.findAll().isEmpty()) return;

            Category desserts = new Category();
            desserts.setName("Desserts");
            desserts.setDescription("Sweet treats");

            Category drinks = new Category();
            drinks.setName("Drinks");
            drinks.setDescription("Beverages");

            Category iceCream = new Category();
            iceCream.setName("Ice Cream");
            iceCream.setDescription("Frozen treats");

            desserts = categoryRepository.save(desserts);
            drinks = categoryRepository.save(drinks);
            iceCream = categoryRepository.save(iceCream);

            // Desserts
            saveFoodItem("Chocolate Cake Slice", "Rich chocolate cake", "450.00", desserts);
            saveFoodItem("Brownie", "Chocolate brownie", "400.00", desserts);
            saveFoodItem("Classic Brownie", "Classic rich chocolate brownie", "600.00", desserts);
            saveFoodItem("Nutella Brownie", "Brownie topped with Nutella", "900.00", desserts);
            saveFoodItem("Oreo Brownie", "Brownie baked with Oreo chunks", "1300.00", desserts);
            saveFoodItem("Pancakes", "Stack of pancakes", "600.00", desserts);
            saveFoodItem("Waffles", "Crispy waffles", "650.00", desserts);

            // Ice Cream
            saveFoodItem("Ice Cream (1 scoop)", "Single scoop ice cream", "250.00", iceCream);
            saveFoodItem("Vanilla Ice Cream", "Vanilla flavored ice cream", "170.00", iceCream);
            saveFoodItem("Chocolate Ice Cream", "Chocolate flavored ice cream", "190.00", iceCream);
            saveFoodItem("Strawberry Ice Cream", "Strawberry flavored ice cream", "190.00", iceCream);
            saveFoodItem("Mango Ice Cream", "Mango flavored ice cream", "160.00", iceCream);

            // Drinks
            saveFoodItem("Soft Drinks", "Assorted soft drinks", "200.00", drinks);
            saveFoodItem("Fresh Juice", "Freshly squeezed juice", "350.00", drinks);
            saveFoodItem("Orange Juice", "Freshly squeezed orange juice", "200.00", drinks);
            saveFoodItem("Apple Juice", "Fresh apple juice", "250.00", drinks);
            saveFoodItem("Mango Juice", "Fresh mango juice", "300.00", drinks);
            saveFoodItem("Pineapple Juice", "Fresh pineapple juice", "180.00", drinks);
            saveFoodItem("Watermelon Juice", "Fresh watermelon juice", "200.00", drinks);
            saveFoodItem("Milkshake", "Thick milkshake", "700.00", drinks);
            saveFoodItem("Iced Coffee", "Cold brewed coffee over ice", "600.00", drinks);
            saveFoodItem("Lemonade", "Refreshing lemonade", "300.00", drinks);
            saveFoodItem("King Coconut", "Local king coconut water", "250.00", drinks);

            log.info("Seeded sample menu: sweet categories and food items");
        };
    }

    private void saveFoodItem(String name, String description, String price, Category category) {
        FoodItem item = new FoodItem();
        item.setName(name);
        item.setDescription(description);
        item.setPrice(new java.math.BigDecimal(price));
        item.setStatus(FoodItemStatus.AVAILABLE);
        item.setCategory(category);
        foodItemRepository.save(item);
    }
}
